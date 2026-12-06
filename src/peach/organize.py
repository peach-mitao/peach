"""按模板整理文件名与目录：生成计划、执行、回滚（ADR-0039）。

三件事在一个模块里，因为它们共用同一份判据：什么算「会变的一行」、目标路径怎么算出来、
哪些行必须跳过。散开写的下场是预览说会改、执行时又按另一套规则跳过，而用户手上那份
CSV 于是变成一份不准的清单。

顺序是固定的，和 `scripts/flatten_release_dirs.py` 一致：先备份 SQLite，再动文件，最后
改账本；账本写失败就把文件名改回去。反过来先改账本会留下一批指向不存在路径的行。

路径一律按账本口径（Windows 形态）计算，真正动盘时才由 `platform.translate_ledger_path`
翻译成本机路径。macOS 上因此也能生成和 Windows 完全一样的计划。
"""
from __future__ import annotations

import json
import ntpath
import os
import sqlite3
import stat
import time
from collections.abc import Callable, Iterable, Sequence
from contextlib import contextmanager, nullcontext
from contextvars import ContextVar
from pathlib import Path, PureWindowsPath

from . import interface_text, organize_group
from .catalog_rules import is_jav_code, is_uncensored_release, normalise_code_key, part_marker
from .content_words import UNCENSORED_FILENAME_WORD
from .file_identity import fingerprint
from .jobs import ACTIVE_ASSET_SQL
from .task_retry import transient_delay
from .organize_templates import MAX_PATH, TemplateError, clean_filename, example_path, render, validate_template
from . import media_io
from .platform import (is_windows_path, location_mounts, location_roots, resolve_root,
                       translate_ledger_path, within_root)
from .review_csv import write_rows
from .fsutil import atomic_write_text
from .user_messages import UserFacingError, UserOSError, nested_message

#: 计划 CSV 的列。`reason` 只在 `action=skip` 时有值。
PLAN_FIELDS = ["asset_id", "location", "current_path", "target_path", "action", "reason", "kind"]

#: 文件名与目录组合：`(id, 文件名模板, 目录模板)`。显示名在 `server:labels.organize.preset.<id>`（ADR-0159）。
_PRESET_TEMPLATES = (
    ("codeOnly", "{code}", ""),
    ("codeTitle", "{code}[ {title}]", ""),
    ("codeDefinition", "{code}[ {definition}]", ""),
    ("codeActors", "{code}[ {actors}]", ""),
    ("byStudio", "{code}[ {title}]", "{studio}"),
    ("bySeries", "{code}[ {title}]", "{series}"),
    ("byActors", "{code}[ {title}]", "{actors}"),
    ("byYear", "{code}[ {title}]", "{year}"),
    ("studioThenCode", "{code}[ {title}][ CD{cd}]", "{studio}/{code}"),
)


def _preset(preset_id: str, file_template: str, dir_template: str) -> dict[str, str]:
    """一个预设：`label` 是 zh-CN 原文，`label_code` 给前端取当前语言；`example` 是用示例字段渲染的完整路径。"""
    code = f"labels.organize.preset.{preset_id}"
    return {"id": preset_id, "label": interface_text.text(f"server:{code}"), "label_code": code,
            "file": file_template, "dir": dir_template, "example": example_path(file_template, dir_template)["example"]}


PRESETS: tuple[dict[str, str], ...] = tuple(_preset(*row) for row in _PRESET_TEMPLATES)


#: 跳过原因的 id（ADR-0162）。计划行的 `reason` 与计划结果的 `reasons` 计数按 id 记，下载后整理按 id 判断；
#: 界面按 `reason_codes`（id → code）取当前语言，写给人看的计划 CSV 按本机语言渲染。
SKIP_REASON_IDS = ("offline", "missingField", "outsideRoot", "targetExists", "crossVolume", "tooLong",
                   "sidecarUnknown", "sidecarUnreadable", "sidecarUnverified")
SKIP_OFFLINE, SKIP_MISSING_FIELD, SKIP_OUTSIDE_ROOT, SKIP_TARGET_EXISTS, SKIP_CROSS_VOLUME, SKIP_TOO_LONG = SKIP_REASON_IDS[:6]
SKIP_SIDECAR_UNKNOWN, SKIP_SIDECAR_UNREADABLE, SKIP_SIDECAR_UNVERIFIED = SKIP_REASON_IDS[-3:]
SKIP_REASON_CODES = {reason_id: f"labels.organize.skip.{reason_id}" for reason_id in SKIP_REASON_IDS}


def skip_reason_text(reason_id: str, language: str = interface_text.SOURCE_LANGUAGE) -> str:
    """跳过原因的一句话；不是登记过的 id 时原样返回。"""
    code = SKIP_REASON_CODES.get(reason_id)
    return interface_text.text(f"server:{code}", None, language) if code else reason_id


#: 挂载上的 `os.rename` 证明不了云端真的改了名的来源：PikPak 挂载对大文件常报 WinError 50，
#: 回报成功时官方目录也可能没变。这些来源的改名只交给显式注入的官方核验实现。
VERIFIED_RENAME_LOCATIONS = frozenset({"pikpak"})
_verified_renames: ContextVar[dict] = ContextVar('verified_renames', default={})


class OrganizeError(UserFacingError, ValueError):
    """整理本身拒绝执行。消息直接给用户看；接口按参数错误回 400。"""


class UnverifiedRename(UserFacingError, OSError):
    """来源的改名须经官方核验，而当前进程没有注入核验通道。"""


@contextmanager
def verified_renames(location: str, rename: Callable[[str, str], None]):
    """在这段上下文里，`location` 的改名交给 `rename`（它自己确认云端结果）。"""
    current = _verified_renames.get()
    if location in current:
        raise RuntimeError(f"verified rename already injected for location {location}")
    token = _verified_renames.set({**current, location: rename})
    try:
        yield
    finally:
        _verified_renames.reset(token)


def _location_of(raw: str) -> str | None:
    """账本路径或本机挂载路径属于哪个来源。"""
    location, _index, _tail = resolve_root(raw, location_roots())
    if location is None and not is_windows_path(raw):
        local = Path(raw)
        for name, mounts in location_mounts().items():
            if any(within_root(local, mount) for mount in mounts):
                return name
    return location


def unverified_location(location: str | None) -> bool:
    """这个来源的改名须经官方核验，而当前进程没有注入。"""
    return location in VERIFIED_RENAME_LOCATIONS and location not in _verified_renames.get()


def refuse_unverified(paths: Iterable[str]) -> None:
    """整批动盘之前的门槛：涉及须核验来源而没有核验通道时整批拒绝，一个文件都不动。"""
    locations = [_location_of(str(path)) for path in paths]
    blocked = sorted({location for location in locations
                      if unverified_location(location)})
    if blocked:
        raise OrganizeError("errors.organize.unverifiedBatch", {"locations": '、'.join(blocked)})


def _definition(width, height) -> str:
    """按高度给一档画质。取不到尺寸就留空，让可选分组整段省略。"""
    try:
        lines = int(height or 0)
        columns = int(width or 0)
    except (TypeError, ValueError):
        return ""
    if columns and lines and columns < lines:
        # 竖屏素材按短边算，不然一条 1080×1920 会被报成 1920p。
        lines = columns
    for floor, label in ((2160, "4K"), (1440, "1440p"), (1080, "1080p"),
                         (720, "720p"), (480, "480p")):
        if lines >= floor:
            return label
    return ""


def placeholder_values(row, performers: Sequence[str] = ()) -> dict[str, str]:
    """一行资产的占位符取值，全部来自 approved 真相字段。

    候选表一个都不查：整理会改文件系统，而文件系统上没有地方记「这个名字是猜的」。
    """
    code = str(row["code"] or "")
    name = str(row["name"] or "")
    title = str(row["catalog_title"] or "") or str(row["original_title"] or "")
    release_date = str(row["release_date"] or "")
    marker = part_marker(name)
    return {
        "code": normalise_code_key(code) if is_jav_code(code) else code.strip(),
        "title": title.strip(),
        "studio": str(row["studio"] or "").strip(),
        "series": str(row["series"] or "").strip(),
        "year": release_date[:4] if len(release_date) >= 4 else "",
        # 四个以上就不再往文件名里塞：名字会长到在资源管理器里看不见番号。
        "actors": "、".join(list(performers)[:4]),
        "cd": marker.upper() if marker else "",
        # 有码不是本机可核验的事实，所以只在有无码证据时给值；`[{mosaic}]` 于是
        # 在普通片上整段消失，而不是写上一个猜出来的「有码」。
        "mosaic": UNCENSORED_FILENAME_WORD if is_uncensored_release(name, code) else "",
        "definition": _definition(row["width"], row["height"]),
    }


def _performers(connection: sqlite3.Connection, location: str) -> dict[int, list[str]]:
    """资产 → 出演者规范名。`entity` 是规范身份，扁平字段只是兼容投影（ADR-0005）。"""
    found: dict[int, list[str]] = {}
    for asset_id, name in connection.execute(
        "SELECT ae.asset_id,e.canonical_name FROM asset_entity ae "
        "JOIN entity e ON e.id=ae.entity_id JOIN asset a ON a.id=ae.asset_id "
        "WHERE e.kind='performer' AND a.location=? ORDER BY e.canonical_name",
        (location,),
    ):
        found.setdefault(int(asset_id), []).append(str(name))
    return found


def _rows(connection: sqlite3.Connection, location: str,
          asset_ids: Sequence[int] | None = None) -> list[sqlite3.Row]:
    """这个来源上会被整理的行：只有视频，且不在回收站里。

    只取视频不是图省事。模板说的是「一部片叫什么」，
    它回答不了一张封面该叫什么。
    """
    connection.row_factory = sqlite3.Row
    ids = list(dict.fromkeys(int(value) for value in (asset_ids or ())))
    selected = f" AND id IN ({','.join('?' * len(ids))})" if asset_ids is not None else ""
    if asset_ids is not None and not ids:
        return []
    return connection.execute(
        "SELECT id,location,path,name,code,catalog_title,original_title,studio,series,"
        f"release_date,width,height FROM asset WHERE location=? AND {ACTIVE_ASSET_SQL} "
        f"AND medium='video' AND path IS NOT NULL AND trim(path)<>''{selected} ORDER BY id",
        (location, *ids),
    ).fetchall()


def _extension(name: str) -> str:
    stem, dot, ext = str(name).rpartition(".")
    return f".{ext}" if dot and stem else ""


def scope_path(location: str, path: str = '', roots=None) -> str:
    """将指定目录核对并转换为账本路径；空值表示整个来源。"""
    if not isinstance(path, str):
        raise OrganizeError('errors.organize.scopeNotDirectory')
    text = path.strip()
    if not text:
        return ''
    if '..' in PureWindowsPath(text).parts or '\x00' in text:
        raise OrganizeError('errors.organize.scopeTraversal')
    declared = location_roots() if roots is None else roots
    if resolve_root(text, declared)[0] != location:
        local = Path(text)
        if local.is_absolute():
            for index, mount in enumerate(location_mounts().get(location, ())):
                if within_root(local, mount) and index < len(declared.get(location, ())):
                    tail = local.resolve().relative_to(mount.resolve())
                    text = str(PureWindowsPath(declared[location][index], *tail.parts))
                    break
    candidate = PureWindowsPath(text)
    if not candidate.is_absolute() or '..' in candidate.parts:
        raise OrganizeError('errors.organize.scopeNotAbsolute')
    canonical = ntpath.normpath(text)
    if resolve_root(canonical, declared)[0] != location:
        raise OrganizeError('errors.organize.scopeOutsideLocation')
    return canonical


def _directory_names(directory: str, listings: dict[str, list[str]]) -> list[str]:
    """同一目录只列一次；目录不存在时由执行阶段报告缺失。"""
    if directory not in listings:
        native = _media_path(directory)
        try:
            listings[directory] = media_io.bounded(media_io.mount_key(native),
                                                   organize_group.file_names, native)
        except FileNotFoundError:
            # 旧账本里的源目录已消失时，执行入口仍会逐文件报 sourceMissing。
            listings[directory] = []
    return listings[directory]


def _sidecar_plan(connection, asset_id: int, source: str, target: str,
                  listings: dict[str, list[str]]) -> tuple[list[dict], list[str]]:
    """列不出源目录时拒绝这组，不能假装它没有旁挂文件。"""
    members, pending = organize_group.members(source, target,
                                               _directory_names(ntpath.dirname(source), listings))
    subtitles = {str(path).casefold(): int(row_id) for row_id, path in connection.execute(
        'SELECT id,path FROM asset_subtitle WHERE asset_id=?', (asset_id,))}
    for member in members:
        if member['kind'] == 'subtitle':
            member['subtitle_id'] = subtitles.get(member['current_path'].casefold())
    return members, pending


def _group_target_taken(source: str, target: str, members: list[dict],
                        listings: dict[str, list[str]], claimed: set[str]) -> bool:
    paths = [{'current_path': source, 'target_path': target}, *members]
    own = {entry['current_path'].casefold() for entry in paths}
    targets = [entry['target_path'].casefold() for entry in paths]
    occupied = {ntpath.join(directory, name).casefold()
                for directory in {ntpath.dirname(entry['target_path']) for entry in paths}
                for name in _directory_names(directory, listings)}
    return len(targets) != len(set(targets)) or any(
        dest in claimed or dest in occupied and dest not in own for dest in targets)


def _planned_group(connection, row, source: str, target: str, location: str,
                   listings: dict[str, list[str]], claimed: set[str]) -> tuple[list[dict], str, list[str]]:
    """给一组配套文件判定可移动性，并把未确认文件原样交还给预览。"""
    try:
        members, pending = _sidecar_plan(connection, int(row['id']), source, target, listings)
        taken = _group_target_taken(source, target, members, listings, claimed)
    except OSError:
        return [], SKIP_SIDECAR_UNREADABLE, []
    if taken:
        return members, SKIP_TARGET_EXISTS, []
    if pending:
        return members, SKIP_SIDECAR_UNKNOWN, pending
    if location in VERIFIED_RENAME_LOCATIONS and members:
        return members, SKIP_SIDECAR_UNVERIFIED, [member['current_path'] for member in members]
    if any(ntpath.splitdrive(member['current_path'])[0].casefold()
           != ntpath.splitdrive(member['target_path'])[0].casefold()
           or len(member['target_path']) > MAX_PATH for member in members):
        return members, SKIP_CROSS_VOLUME, []
    return members, '', []


def _render_target(row, path: str, root: str, selected_path: str,
                   file_template: str, dir_template: str, performers: Sequence[str]) -> tuple[str, str]:
    """由已确认的资料得到目标路径；必需字段缺失时返回空路径。"""
    values = placeholder_values(row, performers)
    target_dir = ntpath.dirname(path)
    missing: set[str] = set()
    if dir_template:
        rendered, absent = render(dir_template, values, directory=True)
        missing |= absent
        if not rendered:
            return '', target_dir
        target_dir = ntpath.join(selected_path or root, *rendered.split('/'))
    name = str(row['name'] or ntpath.basename(path))
    target_name = clean_filename(name)
    if file_template:
        rendered, absent = render(file_template, values)
        missing |= absent
        if not rendered:
            return '', target_dir
        target_name = rendered + _extension(name)
    return ('' if missing else ntpath.join(target_dir, target_name)), target_dir


def build_plan(connection: sqlite3.Connection, *, location: str,
               file_template: str = "", dir_template: str = "",
               roots=None, online: bool | None = None,
               asset_ids: Sequence[int] | None = None, path: str = '') -> dict:
    """按目录范围与可选模板生成逐文件整理计划。

    返回 `{"rows": [...], "counts": {...}}`：`rows` 只含会变的行与被跳过的行，
    已经就是目标名字的行只进 `counts["unchanged"]`——几万行原样列出来，用户要找的
    那几百行反而看不见了。

    挂载判定使用 `root_online`，同目录文件只列一次，用于保守识别配套文件与撞名。
    执行阶段仍在 `rename` 前复查目标占用（ADR-0039）。
    """
    file_template = validate_template(file_template)
    dir_template = validate_template(dir_template, directory=True)
    declared = dict(location_roots() if roots is None else roots)
    selected_path = scope_path(location, path, declared)
    rows = _rows(connection, location, asset_ids)
    if selected_path:
        selected = PureWindowsPath(selected_path)
        rows = [row for row in rows if PureWindowsPath(row['path']).is_relative_to(selected)]
    counts: dict[str, int] = {"total": len(rows), "unchanged": 0, "change": 0, "skip": 0}
    reasons: dict[str, int] = {}
    plan: list[dict] = []

    def skip(row, reason: str, target: str = "", *, pending: list[str] | None = None) -> None:
        counts["skip"] += 1
        reasons[reason] = reasons.get(reason, 0) + 1
        plan.append({"asset_id": row["id"], "location": location,
                     "current_path": str(row["path"]), "target_path": target,
                     "action": "skip", "reason": reason,
                     **({'pending_sidecars': pending} if pending else {})})

    root_states = None
    if online is None:
        root_states = [root_online(_media_path(root)) for root in declared.get(location, ())]
        online = any(root_states)
    if not online:
        for row in rows:
            skip(row, SKIP_OFFLINE)
        return _plan(plan, counts, reasons)

    performers = _performers(connection, location)
    # 目标撞名先按账本已知的路径判一遍：同一批里两行算出同一个名字，或者目标位置上
    # 已经躺着另一条记录，都在预览里就说清楚，而不是等执行到一半才报一行失败。
    claimed = {str(path).casefold(): int(aid) for aid, path in connection.execute(
        'SELECT id,path FROM asset WHERE location=? AND path IS NOT NULL', (location,))}
    listings: dict[str, list[str]] = {}
    claimed_disk_targets: set[str] = set()

    for row in rows:
        path = str(row["path"])
        matched, index, _tail = resolve_root(path, declared)
        if matched != location or index < 0:
            skip(row, SKIP_OUTSIDE_ROOT)
            continue
        root = declared[location][index]
        if root_states is not None and not root_states[index]:
            skip(row, SKIP_OFFLINE)
            continue
        current_dir = ntpath.dirname(path)
        target, target_dir = _render_target(row, path, root, selected_path, file_template,
                                             dir_template, performers.get(int(row['id']), []))
        if not target:
            skip(row, SKIP_MISSING_FIELD)
            continue
        if target == path:
            counts["unchanged"] += 1
            continue
        if ntpath.splitdrive(target)[0].casefold() != ntpath.splitdrive(path)[0].casefold():
            skip(row, SKIP_CROSS_VOLUME, target)
            continue
        if len(target) > MAX_PATH:
            skip(row, SKIP_TOO_LONG, target)
            continue
        occupant = claimed.get(target.casefold())
        if occupant is not None and occupant != int(row["id"]):
            skip(row, SKIP_TARGET_EXISTS, target)
            continue
        sidecars, reason, pending = _planned_group(connection, row, path, target, location,
                                                    listings, claimed_disk_targets)
        if reason:
            skip(row, reason, target, pending=pending)
            continue
        claimed.pop(path.casefold(), None)
        claimed[target.casefold()] = int(row["id"])
        claimed_disk_targets.update(entry['target_path'].casefold() for entry in sidecars)
        claimed_disk_targets.add(target.casefold())
        counts["change"] += 1
        if sidecars:
            counts['sidecars'] = counts.get('sidecars', 0) + len(sidecars)
        plan.append({
            "asset_id": row["id"], "location": location, "current_path": path,
            "target_path": target,
            "action": "rename" if target_dir == current_dir else "move", "reason": "",
            **({'sidecars': sidecars} if sidecars else {}),
        })
    return _plan(plan, counts, reasons)


def _plan(rows: list[dict], counts: dict[str, int], reasons: dict[str, int]) -> dict:
    """计划结果；`reason_codes` 是跳过原因 id 到 code 的对照，界面按它取当前语言。"""
    return {"rows": rows, "counts": counts, "reasons": reasons,
            "reason_codes": {reason: SKIP_REASON_CODES[reason] for reason in reasons if reason in SKIP_REASON_CODES}}


def write_plan(path: Path | str, rows: Sequence[dict]) -> Path:
    """计划 CSV 是写给人看的：跳过原因按本机语言写成一句话。"""
    language = interface_text.local_language()
    lines = []
    for row in rows:
        lines.append({**row, 'kind': 'video',
                      'reason': skip_reason_text(str(row.get('reason') or ''), language)})
        for member in row.get('sidecars', ()):
            lines.append({**member, 'asset_id': row['asset_id'], 'location': row['location'],
                          'action': row['action'], 'reason': ''})
        for pending in row.get('pending_sidecars', ()):
            lines.append({'asset_id': row['asset_id'], 'location': row['location'],
                          'current_path': pending, 'target_path': '', 'action': 'pending',
                          'reason': skip_reason_text(SKIP_SIDECAR_UNKNOWN, language), 'kind': 'sidecar'})
    write_rows(path, PLAN_FIELDS, lines, atomic=True, fill_missing=True)
    return Path(path)


def plan_path(root: Path | str, location: str) -> Path:
    return Path(root) / f"organize-plan-{location}.csv"


def batch_log_dir(root: Path | str) -> Path:
    return Path(root) / "organize-batches"


def latest_batch(root: Path | str) -> Path | None:
    """最近一个批次日志；一次都没执行过返回 None。"""
    logs = sorted(batch_log_dir(root).glob("organize-*.json"))
    return logs[-1] if logs else None


#: 批次日志留几份，与整理前的账本备份（`ledger_backups.ORGANIZE_KEEP_RECENT`）同数。
BATCH_LOG_KEEP = 5


def _pending_cloud(path: Path) -> bool:
    payload = json.loads(path.read_text(encoding='utf-8'))
    return any('cloud' in intent for intent in payload.get('pending', {}).values())


def _pending_group(path: Path) -> bool:
    payload = json.loads(path.read_text(encoding='utf-8'))
    return any('members' in intent for intent in payload.get('pending', {}).values())


def batch_for_rollback(root: Path | str) -> Path | None:
    """优先返回仍需核对的云端或成组回执，即使生成了更新的批次。"""
    logs = sorted(batch_log_dir(root).glob('organize-*.json'), reverse=True)
    for path in logs:
        try:
            if _pending_cloud(path) or _pending_group(path):
                return path
        except (OSError, ValueError):
            continue
    return next(iter(logs), None)


def check_pending_cloud_batch(root: Path | str, stamp: str) -> None:
    """上一批云端操作未确认时，保留原回执供恢复或回滚。"""
    for path in batch_log_dir(root).glob('organize-*.json'):
        if path.name != f'organize-{stamp}.json' and _pending_cloud(path):
            raise OrganizeError('api.organize.cloudRollbackRequired')


def check_pending_group_batch(root: Path | str, stamp: str) -> None:
    """上一组有未确认文件时，不允许新批次盖过原批次回执。"""
    for path in batch_log_dir(root).glob('organize-*.json'):
        if path.name != f'organize-{stamp}.json' and _pending_group(path):
            raise OrganizeError('api.organize.groupRollbackRequired')


def prune_batches(root: Path | str, keep: int = BATCH_LOG_KEEP) -> int:
    """批次日志按名字（即执行时刻）只留最近 `keep` 份，返回删掉的份数。

    「回滚上一批」只读最近那一份，更早的批次只剩历史；每次下载整理也各留一份，不清就只增不减。
    删不掉的跳过，下次再清。
    """
    logs = sorted(batch_log_dir(root).glob("organize-*.json"))
    removed = 0
    for path in logs[:-keep] if keep > 0 else logs:
        try:
            if _pending_cloud(path) or _pending_group(path):
                continue
            path.unlink()
            removed += 1
        except (OSError, ValueError):
            continue
    return removed


def _media_path(raw):
    from .smb_media import resolve
    return resolve(raw) or translate_ledger_path(raw)


def root_online(path) -> bool:
    """挂载根在不在线；读取超时或读取进程失败按离线算，不让一个挂死的根卡住整份计划。"""
    try:
        return bool(media_io.root_online(path))
    except OSError:
        return False


def _rename(source: str, target: str) -> None:
    """按账本路径改名，真正动盘时翻译成本机路径。

    须核验来源（`VERIFIED_RENAME_LOCATIONS`）交给注入的官方改名；没有注入时拒绝。
    """
    location = _location_of(str(source))
    if location in VERIFIED_RENAME_LOCATIONS:
        verified = _verified_renames.get().get(location)
        if verified is None:
            raise UnverifiedRename("errors.organize.unverifiedRename", {"location": location})
        verified(str(source), str(target))
        return
    from .smb_media import resolve
    remote_source, remote_target = resolve(source), resolve(target)
    if remote_source is not None or remote_target is not None:
        if remote_source is None or remote_target is None:
            raise UserOSError('errors.organize.smbSameRootOnly')
        remote_target.parent.mkdir(parents=True, exist_ok=True)
        remote_source.rename(remote_target)
        return
    local_source = translate_ledger_path(source)
    local_target = translate_ledger_path(target)
    local_target.parent.mkdir(parents=True, exist_ok=True)
    os.rename(local_source, local_target)


def _update_row(connection: sqlite3.Connection, asset_id: int,
                old_path: str, new_path: str) -> int:
    return connection.execute(
        "UPDATE asset SET path=?,name=? WHERE id=? AND path=?",
        (new_path, ntpath.basename(new_path), int(asset_id), old_path),
    ).rowcount


class MoveFailure(str):
    """一条没动成的原因：字符串本身是 zh-CN 原文，另带 code 与参数；可自动恢复的带重试间隔。"""

    def __new__(cls, reason: str, *, retry_after: float | None = None, code: str = "",
                params: dict | None = None):
        value = super().__new__(cls, reason)
        value.retryable = retry_after is not None
        value.retry_after = retry_after
        value.code = code
        value.params = dict(params or {})
        return value


def _failure(code: str, params: dict | None = None, *, retry_after: float | None = None) -> MoveFailure:
    return MoveFailure(interface_text.text(f"server:{code}", params), retry_after=retry_after, code=code,
                       params=params)


def _skipped(reason: str) -> MoveFailure:
    """执行时撞上的跳过原因：失败行的 `reason` 是 zh-CN 原文，`reason_code` 是与计划同一条 code。"""
    return MoveFailure(skip_reason_text(reason), code=SKIP_REASON_CODES.get(reason, ""))


def _reason_fields(outcome: str) -> dict:
    """失败行里的原因：`reason` 是 zh-CN 原文，带 code 的另给 `reason_code` 与 `reason_params`。"""
    if isinstance(outcome, MoveFailure) and outcome.code:
        return {"reason": str(outcome), "reason_code": outcome.code, "reason_params": outcome.params}
    return {"reason": outcome}


def _on_mount(*paths) -> bool:
    """这些路径都在本机挂载上（不是 SMB 直连）：存在判断与改名交给 `media_io.MountWorker`。"""
    return all(isinstance(path, Path) for path in paths)


def _relocate(source: str, target: str, worker: media_io.MountWorker) -> str:
    """改名并当场判撞名：`ok` 改成了，`missing` 源不在，`taken` 目标被别的文件占着。

    本机挂载上的判断与改名在 `worker` 的子进程里一次做完，挂死的挂载只让这一条超时；
    SMB 直连带自己的连接期限，留在本进程。须核验来源的改名交给注入的官方改名。
    """
    local_source, local_target = _media_path(source), _media_path(target)
    case_only = source.casefold() == target.casefold()
    if _on_mount(local_source, local_target):
        if _location_of(str(source)) not in VERIFIED_RENAME_LOCATIONS:
            return worker.call('move', str(local_source), str(local_target), case_only)
        checked = worker.call('move', str(local_source), str(local_target), case_only, False)
        if checked != 'ready':
            return checked
    else:
        if not local_source.exists():
            return 'missing'
        if local_target.exists() and not case_only:
            return 'taken'
    _rename(source, target)
    return 'ok'


def _landed(settled: str, previous: str, worker: media_io.MountWorker) -> bool:
    """文件已经在 `settled`、`previous` 上没有了（只改大小写时两者是同一个文件）。"""
    landed, left = _media_path(settled), _media_path(previous)
    case_only = settled.casefold() == previous.casefold()
    if _on_mount(landed, left):
        (_exists, is_file), (still_there, _is_file) = worker.call('probe', [str(landed), str(left)])
    else:
        is_file, still_there = landed.is_file(), left.exists()
    return is_file and (case_only or not still_there)


def _file_identity(path: str, worker: media_io.MountWorker) -> tuple[bool, list | None]:
    native = _media_path(path)
    try:
        info = worker.call('stat', str(native)) if isinstance(native, Path) else native.stat(with_identity=True)
    except FileNotFoundError:
        return False, None
    return True, fingerprint(info) if stat.S_ISREG(info.st_mode) else None


def _move_one(connection: sqlite3.Connection, asset_id: int,
              old_path: str, new_path: str, worker: media_io.MountWorker | None = None) -> str:
    """动一个文件并同步账本；返回 `ok` 或跳过／失败原因。

    账本写失败就把文件改回去：反过来留下的是一条指向不存在路径的行，而它看起来
    和正常的行没有任何区别。挂载上的判断与改名超时只让这一条失败。
    """
    if ntpath.splitdrive(old_path)[0].casefold() != ntpath.splitdrive(new_path)[0].casefold():
        # 计划那一步已经拦过一次。这里再拦是因为执行接受的是一份计划数据，而计划可以
        # 来自命令行、来自一份被人编辑过的 CSV；跨盘「改名」在这台机器上会退化成
        # 拷贝加删除，中断就是半个文件。
        return _skipped(SKIP_CROSS_VOLUME)
    if worker is None:
        with media_io.MountWorker() as worker:
            return _move_one(connection, asset_id, old_path, new_path, worker)
    try:
        moved = _relocate(old_path, new_path, worker)
    except OSError as error:
        return _failure("labels.organize.failure.renameFailed", {"error": str(error.strerror or error)},
                        retry_after=transient_delay(error))
    if moved == 'missing':
        return _failure("labels.organize.failure.sourceMissing")
    if moved == 'taken':
        return _skipped(SKIP_TARGET_EXISTS)
    try:
        if not _update_row(connection, asset_id, old_path, new_path):
            raise OrganizeError("errors.organize.rowChanged")
        connection.commit()
    except Exception as error:
        connection.rollback()
        try:
            if _relocate(new_path, old_path, worker) == 'ok':
                return _failure("labels.organize.failure.ledgerRolledBack", {"error": nested_message(error)})
        except OSError:
            pass
        return _failure("labels.organize.failure.ledgerStuck", {"error": nested_message(error)})
    return "ok"


def _settle(connection: sqlite3.Connection, asset_id: int, ledger_path: str | None,
            old_path: str, new_path: str, worker: media_io.MountWorker, *, pending: dict,
            save: Callable[[], None], cloud=None) -> str:
    """一条要从 `old_path` 改到 `new_path` 的结果：账本与文件都已在新位置就算做完
    （上一轮提交了账本、没来得及记日志），否则动一次。"""
    if cloud is not None:
        from .organize_cloud_batch import settle
        return settle(cloud, connection, asset_id, ledger_path, old_path, new_path, pending, save)
    key = str(asset_id)
    intent = pending.get(key)
    try:
        if ledger_path == new_path:
            if _landed(new_path, old_path, worker):
                return 'ok'
        if ledger_path != old_path:
            return _failure("errors.organize.rowChanged")
        source_exists, identity = _file_identity(old_path, worker)
        if intent is not None:
            if intent['from'] != old_path or intent['to'] != new_path:
                return _failure("labels.organize.failure.moveUnverified")
            expected = intent['identity']
            if not source_exists:
                if expected is None or _file_identity(new_path, worker)[1] != expected:
                    return _failure("labels.organize.failure.moveUnverified")
                return _settle_moved(connection, asset_id, old_path, new_path)
            if expected is not None and identity != expected:
                return _failure("labels.organize.failure.moveUnverified")
        elif source_exists:
            pending[key] = {'from': old_path, 'to': new_path, 'identity': identity}
            save()
    except OSError as error:
        return _failure("labels.organize.failure.renameFailed", {"error": str(error.strerror or error)},
                        retry_after=transient_delay(error))
    outcome = _move_one(connection, asset_id, old_path, new_path, worker)
    if isinstance(outcome, MoveFailure) and outcome.code in {
        SKIP_REASON_CODES[SKIP_CROSS_VOLUME], SKIP_REASON_CODES[SKIP_TARGET_EXISTS],
        'labels.organize.failure.ledgerRolledBack',
    }:
        pending.pop(key, None)
    return outcome


def _settle_moved(connection, asset_id, old_path, new_path):
    """上次已改名且文件身份吻合，只补账本；失败时保留意图供下次继续。"""
    try:
        if not _update_row(connection, asset_id, old_path, new_path):
            raise OrganizeError("errors.organize.rowChanged")
        connection.commit()
    except Exception as error:
        connection.rollback()
        return _failure("labels.organize.failure.ledgerStuck", {"error": nested_message(error)},
                        retry_after=transient_delay(error))
    return "ok"


def _apply_planned_row(connection, row, worker, pending, save, cloud):
    asset_id = int(row['asset_id'])
    old_path, new_path = str(row['current_path']), str(row['target_path'])
    current = connection.execute('SELECT path,disposal FROM asset WHERE id=?', (asset_id,)).fetchone()
    if cloud is not None and str(asset_id) in pending and (current is None or current[1] is not None):
        from .organize_clouddrive import UnconfirmedMove
        raise OrganizeError(UnconfirmedMove.CODE)
    if current is None or current[1] is not None:
        return _failure('labels.organize.failure.assetGone')
    if row.get('sidecars'):
        return _move_group(connection, row, current[0], worker, pending, save)
    return _settle(connection, asset_id, current[0], old_path, new_path, worker,
                   pending=pending, save=save, cloud=cloud)


def _group_paths(row: dict) -> list[dict]:
    return [*row['sidecars'], {'kind': 'video', 'current_path': row['current_path'],
                               'target_path': row['target_path']}]


def _undo_members(moved: list[dict], worker: media_io.MountWorker) -> bool:
    """只撤回这一次已确认移动的成员；目标被占时停下并保留意图供人工复核。"""
    for member in reversed(moved):
        try:
            if _relocate(member['target_path'], member['current_path'], worker) != 'ok':
                return False
        except OSError:
            return False
    return True


def _move_group_files(paths: list[dict], identities: list, worker: media_io.MountWorker,
                      pending: dict, key: str, save: Callable[[], None]) -> tuple[list[dict], str]:
    """按身份意图逐个落盘；单项失败时尝试撤回本次已移动的成员。"""
    moved: list[dict] = []
    for member, expected in zip(paths, identities, strict=True):
        before, old_identity = _file_identity(member['current_path'], worker)
        after, new_identity = _file_identity(member['target_path'], worker)
        if not before and after and new_identity == expected:
            moved.append(member)
            continue
        if not before or old_identity != expected or (after and
                member['current_path'].casefold() != member['target_path'].casefold()):
            return moved, _failure('labels.organize.failure.moveUnverified')
        try:
            outcome = _relocate(member['current_path'], member['target_path'], worker)
        except OSError as error:
            # 超时的改名可能已经在挂载层完成；保留身份意图供下一次核对。
            _undo_members(moved, worker)
            return moved, _failure('labels.organize.failure.renameFailed',
                                   {'error': str(error.strerror or error)}, retry_after=transient_delay(error))
        if outcome != 'ok':
            if _undo_members(moved, worker):
                pending.pop(key, None)
                save()
            return moved, (_skipped(SKIP_TARGET_EXISTS) if outcome == 'taken'
                           else _failure('labels.organize.failure.sourceMissing'))
        moved.append(member)
    return moved, 'ok'


def _move_group(connection, row: dict, ledger_path: str | None, worker: media_io.MountWorker,
                pending: dict, save: Callable[[], None]) -> str:
    """旁挂文件先行、视频最后；全部落盘后才在同一事务更新视频与已登记字幕。"""
    asset_id = int(row['asset_id'])
    source, target = row['current_path'], row['target_path']
    paths = _group_paths(row)
    if any(ntpath.splitdrive(member['current_path'])[0].casefold() !=
           ntpath.splitdrive(member['target_path'])[0].casefold() for member in paths):
        return _skipped(SKIP_CROSS_VOLUME)
    key = str(asset_id)
    intent = pending.get(key)
    try:
        if ledger_path == target and all(_landed(member['target_path'], member['current_path'], worker)
                                         for member in paths):
            return 'ok'
        if ledger_path != source:
            return _failure('errors.organize.rowChanged')
        if intent is None:
            identities = []
            for member in paths:
                exists, identity = _file_identity(member['current_path'], worker)
                if not exists:
                    return _failure('labels.organize.failure.sourceMissing')
                if identity is None:
                    return _failure('labels.organize.failure.moveUnverified')
                identities.append(identity)
            intent = {'from': source, 'to': target, 'members': paths, 'identities': identities}
            pending[key] = intent
            save()
        if intent.get('from') != source or intent.get('to') != target or intent.get('members') != paths:
            return _failure('labels.organize.failure.moveUnverified')
        moved, outcome = _move_group_files(paths, intent['identities'], worker, pending, key, save)
        if outcome != 'ok':
            return outcome
        try:
            if not _update_row(connection, asset_id, source, target):
                raise OrganizeError('errors.organize.rowChanged')
            for member in row['sidecars']:
                subtitle_id = member.get('subtitle_id')
                if subtitle_id is not None and connection.execute(
                    'UPDATE asset_subtitle SET path=?,name=? WHERE id=? AND asset_id=? AND path=?',
                    (member['target_path'], ntpath.basename(member['target_path']), subtitle_id,
                     asset_id, member['current_path']),
                ).rowcount != 1:
                    raise OrganizeError('errors.organize.rowChanged')
            connection.commit()
        except Exception as error:
            connection.rollback()
            if _undo_members(moved, worker):
                pending.pop(key, None)
                save()
                return _failure('labels.organize.failure.ledgerRolledBack', {'error': nested_message(error)})
            return _failure('labels.organize.failure.ledgerStuck', {'error': nested_message(error)})
        return 'ok'
    except OSError as error:
        return _failure('labels.organize.failure.renameFailed', {'error': str(error.strerror or error)},
                        retry_after=transient_delay(error))


def _undo_pending_group(intent: dict, worker: media_io.MountWorker) -> str:
    """账本还在原位时，撤回中断于文件阶段的组；身份不符时保留回执。"""
    try:
        for member, expected in reversed(list(zip(intent['members'], intent['identities'], strict=True))):
            source, target = member['current_path'], member['target_path']
            before, original = _file_identity(source, worker)
            after, moved = _file_identity(target, worker)
            if before and original == expected and (not after or source.casefold() == target.casefold()):
                continue
            if before or not after or moved != expected:
                return _failure('labels.organize.failure.moveUnverified')
            if _relocate(target, source, worker) != 'ok':
                return _failure('labels.organize.failure.moveUnverified')
    except OSError as error:
        return _failure('labels.organize.failure.renameFailed', {'error': str(error.strerror or error)},
                        retry_after=transient_delay(error))
    return 'ok'


def _restore_group_entry(connection, entry: dict, ledger_path: str | None,
                         worker: media_io.MountWorker, pending: dict,
                         entries: list[dict], payload: dict, save: Callable[[], None]) -> tuple[str, dict]:
    """处理已完成或中断中的一组回滚，必要时先把已提交意图写成正式批次行。"""
    asset_id = int(entry['asset_id'])
    source, target = entry['old_path'], entry['new_path']
    if entry.get('interrupted_group') and ledger_path == source:
        outcome = _undo_pending_group(pending[str(asset_id)], worker)
        if outcome == 'ok':
            pending.pop(str(asset_id), None)
        return outcome, entry
    if entry.get('interrupted_group'):
        entry = {key: value for key, value in entry.items() if key != 'interrupted_group'}
        entries.append(entry)
        payload['entries'] = entries
        pending.pop(str(asset_id), None)
        save()
    reverse = {'asset_id': asset_id, 'current_path': target, 'target_path': source,
               'sidecars': [{**member, 'current_path': member['target_path'],
                             'target_path': member['current_path']}
                            for member in entry['sidecars']]}
    return _move_group(connection, reverse, ledger_path, worker, pending, save), entry


def apply_plan(connection: sqlite3.Connection, rows: Sequence[dict], *,
               generated_root: Path | str, progress: Callable[..., None] | None = None,
               stamp: str | None = None, cloud_writers=None) -> dict:
    """执行计划，逐条动文件并同步账本；失败的行单独报，不影响其余行。

    调用方必须在拿到可写连接之前完成 SQLite 备份（`scripting.open_for_write` 与
    `web_organize` 都是这么做的）。这里只负责动盘、写账本和留下批次日志。

    挂载上的存在判断与改名在一个可终止的子进程里逐条做，每条带期限：卡住的那一条
    记失败，剩下的换新进程照做。每条做完先记日志再报进度，取消从进度回调抛出，
    在两条之间生效。
    """
    movable = [row for row in rows if row.get("action") in {"rename", "move"}]
    writers = cloud_writers or {}
    refuse_unverified(path for row in movable
                      for member in [row, *row.get('sidecars', ())]
                      if (member["current_path"], member["target_path"]) not in writers
                      for path in (member["current_path"], member["target_path"]))
    log_path = batch_log_dir(generated_root) / (
        f"organize-{stamp or time.strftime('%Y%m%d-%H%M%S')}.json")
    log_path.parent.mkdir(parents=True, exist_ok=True)
    previous = json.loads(log_path.read_text(encoding='utf-8')) if stamp and log_path.exists() else {}
    entries = list(previous.get('entries') or [])
    pending = dict(previous.get('pending') or {})
    failures = list(previous.get('failures') or []) if writers else []
    completed = {entry['asset_id'] for entry in (*entries, *failures)}
    def save():
        atomic_write_text(log_path, json.dumps(
            {'stamp': stamp or time.strftime('%Y%m%d-%H%M%S'), 'entries': entries, 'failures': failures,
             'pending': pending},
            ensure_ascii=False, indent=1))
    try:
        with media_io.MountWorker() as worker:
            for index, row in enumerate(movable, 1):
                if int(row['asset_id']) in completed:
                    continue
                old_path, new_path = str(row["current_path"]), str(row["target_path"])
                outcome = _apply_planned_row(connection, row, worker, pending, save, writers.get((old_path, new_path)))
                if outcome == "ok":
                    intent = pending.pop(str(row["asset_id"]), {})
                    entry = {"asset_id": int(row["asset_id"]), "old_path": old_path, "new_path": new_path}
                    if row.get('sidecars'):
                        entry['sidecars'] = row['sidecars']
                    if (old_path, new_path) in writers:
                        entry["location"] = "pikpak"
                        entry["cloud"] = intent["cloud"]
                    entries.append(entry)
                else:
                    failures.append({"asset_id": int(row["asset_id"]),
                                     "path": old_path, **_reason_fields(outcome),
                                     "retryable": isinstance(outcome, MoveFailure) and outcome.retryable,
                                     "retry_after": outcome.retry_after if isinstance(outcome, MoveFailure) else None})
                save()
                if progress:
                    progress(checked=index, total=len(movable))
    finally:
        save()
    prune_batches(generated_root)
    return {"moved": len(entries), "failed": len(failures), "failures": failures[:50],
            "batch": log_path.name, "log_path": str(log_path)}


def rollback_batch(connection: sqlite3.Connection, log_path: Path | str, *,
                   progress: Callable[..., None] | None = None, verify_cloud: bool = False) -> dict:
    """把一个批次逆序改回去。已经被人手工改过的行改不回来，单独报出来。"""
    path = Path(log_path)
    payload = json.loads(path.read_text(encoding="utf-8"))
    entries = list(payload.get("entries") or [])
    previous_restored = int(payload.get('restored_count') or 0)
    pending = payload.setdefault('pending', {})
    reversing = {str(entry['asset_id']) for entry in entries}
    interrupted = [dict(asset_id=int(key), old_path=intent['from'], new_path=intent['to'],
                        location='pikpak', cloud=intent['cloud']) for key, intent in pending.items()
                   if key not in reversing and 'cloud' in intent]
    interrupted_groups = [dict(asset_id=int(key), old_path=intent['from'], new_path=intent['to'],
                               sidecars=intent['members'][:-1], interrupted_group=True)
                          for key, intent in pending.items()
                          if key not in reversing and 'members' in intent]
    to_restore = entries + interrupted + interrupted_groups
    moves = [(entry['old_path'], entry['new_path'], entry.get('location')) for entry in to_restore]
    sessions = nullcontext({})
    if verify_cloud:
        from .organize_cloud_batch import file_writers
        sessions = file_writers(moves, location_roots(), rollback=True)
    restored: list[dict] = []
    failures: list[dict] = []
    def save():
        atomic_write_text(path, json.dumps(payload, ensure_ascii=False, indent=1))
    with sessions as writers, media_io.MountWorker() as worker:
        refuse_unverified(path for old, new, _ in moves if (old, new) not in writers for path in (old, new))
        for index, entry in enumerate(reversed(to_restore), 1):
            asset_id = int(entry['asset_id'])
            source, target = entry['old_path'], entry['new_path']
            current = connection.execute('SELECT path FROM asset WHERE id=?', (asset_id,)).fetchone()
            ledger_path = current[0] if current else None
            cloud = writers.get((source, target))
            if 'cloud' in entry:
                from .organize_cloud_batch import settle
                if cloud is None:
                    raise OrganizeError('errors.organize.unverifiedBatch', {'locations': 'pikpak'})
                pending.setdefault(str(asset_id), {'from': source, 'to': target, 'cloud': entry['cloud']})
                outcome = settle(cloud, connection, asset_id, ledger_path, source, target, pending, save,
                                 restoring=True)
            else:
                if entry.get('sidecars'):
                    outcome, entry = _restore_group_entry(connection, entry, ledger_path, worker,
                                                          pending, entries, payload, save)
                else:
                    outcome = _settle(connection, asset_id, ledger_path, target, source, worker,
                                      pending=pending, save=save, cloud=cloud)
            if outcome == "ok":
                pending.pop(str(entry["asset_id"]), None)
                restored.append(entry)
            else:
                failures.append({"asset_id": int(entry["asset_id"]),
                                 "path": str(entry["new_path"]), **_reason_fields(outcome)})
            payload['entries'] = [row for row in entries if row not in restored]
            payload['restored_count'] = previous_restored + len(restored)
            save()
            if progress:
                progress(checked=previous_restored + index, total=previous_restored + len(to_restore))
    remaining = [entry for entry in entries
                 if entry not in restored]
    if remaining or pending:
        payload["entries"] = remaining
        save()
    else:
        # 整批都退回去了，这个批次就不该再出现在「回滚上一批」里。
        path.unlink(missing_ok=True)
    return {"restored": previous_restored + len(restored), "failed": len(failures), "failures": failures[:50],
            "batch": path.name}


__all__ = [
    "MAX_PATH", "PLAN_FIELDS", "PRESETS", "VERIFIED_RENAME_LOCATIONS", "OrganizeError",
    "TemplateError", "UnverifiedRename", "apply_plan", "batch_log_dir", "build_plan",
    "latest_batch", "placeholder_values", "plan_path", "refuse_unverified", "rollback_batch",
    "unverified_location", "verified_renames", "write_plan",
]
