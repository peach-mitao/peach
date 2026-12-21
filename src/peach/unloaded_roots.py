"""已卸载存储根目录的孤立资产盘点与分批安全清理。"""
from __future__ import annotations

import sqlite3
import time
from collections.abc import Mapping, Sequence
from contextlib import closing
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path, PureWindowsPath

from . import file_identity, media_folders, media_identity, migrations, personal_records, update_tasks
from .media_sources import SCANNABLE_LOCATIONS
from .platform import is_windows_path

DEFAULT_CHUNK_SIZE = 5000


@dataclass(frozen=True)
class PrunePlan:
    location: str
    root: str
    matched: int
    to_delete: int
    to_mark_vanished: int
    already_vanished: int
    preserved_trash: int
    preserved_active_downloads: int
    derived_artwork_unreferenced: bool


@dataclass(frozen=True)
class PruneResult:
    location: str
    root: str
    matched: int
    deleted: int
    marked_vanished: int
    preserved_trash: int
    preserved_active_downloads: int
    identities_pruned: int
    backup_path: str | None
    vacuumed: bool


def validate_unloaded_target(
    location: str,
    root: str,
    *,
    declared_roots: Mapping[str, Sequence[str]],
) -> str:
    """拒绝不可扫描来源、非 Windows 路径前缀，以及与任一当前已配置根目录重叠的目标。"""
    if location not in SCANNABLE_LOCATIONS:
        raise ValueError(f"location {location!r} is not a scannable storage source")
    text = str(root or "").strip()
    if not text or not is_windows_path(text) or ".." in PureWindowsPath(text).parts:
        raise ValueError(f"root must be an absolute Windows ledger path: {root!r}")
    candidate = PureWindowsPath(text)
    if len(candidate.parts) < 2:
        raise ValueError(f"refusing to prune an entire drive root without a folder prefix: {root!r}")
    for configured in declared_roots.get(location, ()):
        if media_identity.overlaps(candidate, PureWindowsPath(configured)):
            raise ValueError(
                f"root {str(candidate)!r} overlaps active configured root {configured!r} for {location!r}"
            )
    return str(candidate)


def _active_download_asset_ids(connection: sqlite3.Connection, asset_ids: Sequence[int]) -> set[int]:
    exists = connection.execute(
        "SELECT 1 FROM sqlite_schema WHERE type='table' AND name='download_task'"
    ).fetchone()
    if not exists or not asset_ids:
        return set()
    protected: set[int] = set()
    for offset in range(0, len(asset_ids), 400):
        batch = asset_ids[offset:offset + 400]
        marks = ",".join("?" * len(batch))
        protected.update(
            int(row[0])
            for row in connection.execute(
                f"SELECT DISTINCT asset_id FROM download_task WHERE asset_id IN ({marks}) "
                "AND state NOT IN ('completed', 'failed', 'cancelled')",
                batch,
            )
        )
    return protected


def _matching_assets(
    connection: sqlite3.Connection,
    location: str,
    normalized_root: str,
    *,
    asset_ids: Sequence[int] | None = None,
) -> list[tuple[int, str | None]]:
    clause, params = media_folders.path_predicate(location, normalized_root, alias="a")
    if asset_ids is None:
        return [
            (int(row[0]), row[1])
            for row in connection.execute(
                "SELECT a.id, a.disposal FROM asset a WHERE " + clause + " ORDER BY a.id",
                params,
            )
        ]
    found: list[tuple[int, str | None]] = []
    for offset in range(0, len(asset_ids), 400):
        batch = asset_ids[offset:offset + 400]
        marks = ",".join("?" * len(batch))
        found.extend(
            (int(row[0]), row[1])
            for row in connection.execute(
                f"SELECT a.id, a.disposal FROM asset a WHERE a.id IN ({marks}) AND {clause} ORDER BY a.id",
                (*batch, *params),
            )
        )
    return found


def _classify_ids(
    connection: sqlite3.Connection,
    rows: Sequence[tuple[int, str | None]],
    *,
    max_asset_id: int = 0,
) -> tuple[list[int], list[int], list[int], list[int], list[int]]:
    ids = [asset_id for asset_id, _disposal in rows]
    holders = personal_records.record_holders(connection, ids)
    active_downloads = _active_download_asset_ids(connection, ids)
    to_delete: list[int] = []
    to_mark: list[int] = []
    already_vanished: list[int] = []
    preserved_trash: list[int] = []
    preserved_downloads: list[int] = []
    for asset_id, disposal in rows:
        if disposal == "trash":
            preserved_trash.append(asset_id)
        elif asset_id in active_downloads:
            preserved_downloads.append(asset_id)
        elif asset_id in holders:
            if disposal == personal_records.VANISHED:
                already_vanished.append(asset_id)
            else:
                to_mark.append(asset_id)
        elif max_asset_id and asset_id >= max_asset_id:
            # 保留当前表尾最大 ID 为 vanished，避免无 AUTOINCREMENT 时新资产复用已删 ID。
            if disposal == personal_records.VANISHED:
                already_vanished.append(asset_id)
            else:
                to_mark.append(asset_id)
        else:
            to_delete.append(asset_id)
    return to_delete, to_mark, already_vanished, preserved_trash, preserved_downloads


def plan_prune(
    db_path: str | Path,
    location: str,
    root: str,
    *,
    declared_roots: Mapping[str, Sequence[str]],
) -> PrunePlan:
    """只读预演：统计可删除行、受保护的个人记录行、回收站行与活跃下载绑定行，不修改账本。"""
    normalized = validate_unloaded_target(location, root, declared_roots=declared_roots)
    with closing(sqlite3.connect(migrations.readonly_uri(Path(db_path).resolve()), uri=True, timeout=30)) as connection:
        max_asset_id = int(connection.execute("SELECT COALESCE(MAX(id), 0) FROM asset").fetchone()[0])
        rows = _matching_assets(connection, location, normalized)
        to_delete, to_mark, already_vanished, preserved_trash, preserved_downloads = _classify_ids(
            connection, rows, max_asset_id=max_asset_id,
        )
    return PrunePlan(
        location=location,
        root=normalized,
        matched=len(rows),
        to_delete=len(to_delete),
        to_mark_vanished=len(to_mark),
        already_vanished=len(already_vanished),
        preserved_trash=len(preserved_trash),
        preserved_active_downloads=len(preserved_downloads),
        derived_artwork_unreferenced=bool(to_delete),
    )


def _auto_backup_path(db_path: Path) -> Path:
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    return db_path.with_name(f"{db_path.stem}.pre-prune-{stamp}{db_path.suffix}")


def _optimize_after_prune(connection: sqlite3.Connection, *, vacuum: bool) -> bool:
    has_fts = connection.execute(
        "SELECT 1 FROM sqlite_schema WHERE type='table' AND name='asset_search'"
    ).fetchone()
    if has_fts:
        connection.execute("BEGIN IMMEDIATE")
        try:
            connection.execute("INSERT INTO asset_search(asset_search) VALUES('optimize')")
            connection.execute("COMMIT")
        except BaseException:
            if connection.in_transaction:
                connection.execute("ROLLBACK")
            raise
    connection.execute("PRAGMA wal_checkpoint(TRUNCATE)")
    if vacuum:
        connection.execute("VACUUM")
        connection.execute("PRAGMA wal_checkpoint(TRUNCATE)")
        return True
    return False


def _apply_chunk(
    connection: sqlite3.Connection,
    location: str,
    normalized_root: str,
    chunk_ids: Sequence[int],
    stamp: float,
) -> tuple[list[int], int, int, int]:
    """在单批 `BEGIN IMMEDIATE` 写事务内重新核对路径、回收站、个人记录与活跃下载，防止并发误删。"""
    connection.execute("BEGIN IMMEDIATE")
    try:
        max_asset_id = int(connection.execute("SELECT COALESCE(MAX(id), 0) FROM asset").fetchone()[0])
        current_rows = _matching_assets(connection, location, normalized_root, asset_ids=chunk_ids)
        to_delete, to_mark, _already_vanished, preserved_trash, preserved_downloads = _classify_ids(
            connection, current_rows, max_asset_id=max_asset_id,
        )
        marked = len(personal_records.mark_vanished(connection, to_mark, stamp)) if to_mark else 0
        if to_delete:
            personal_records.delete_asset_rows(connection, to_delete)
        connection.execute("COMMIT")
        return to_delete, marked, len(preserved_trash), len(preserved_downloads)
    except BaseException:
        if connection.in_transaction:
            connection.execute("ROLLBACK")
        raise


def apply_prune(
    db_path: str | Path,
    location: str,
    root: str,
    *,
    declared_roots: Mapping[str, Sequence[str]],
    backup_path: str | Path | None = "auto",
    chunk_size: int = DEFAULT_CHUNK_SIZE,
    vacuum: bool = False,
    is_writer: bool = True,
) -> PruneResult:
    """分批清理指定已卸载根目录的无引用行，每批事务内重验个人记录、回收站与活跃下载。"""
    if not is_writer:
        raise PermissionError("unloaded root prune requires the ledger writer role")
    if chunk_size < 1:
        raise ValueError("chunk_size must be at least 1")
    normalized = validate_unloaded_target(location, root, declared_roots=declared_roots)
    db = Path(db_path)
    active_tasks = update_tasks.running(db)
    if active_tasks:
        raise RuntimeError(f"refusing to prune while background tasks are running: {', '.join(active_tasks)}")
    created_backup: str | None = None
    if backup_path is not None:
        destination = _auto_backup_path(db) if backup_path == "auto" else Path(backup_path)
        migrations.sqlite_backup(db, destination)
        created_backup = str(destination)
    deleted_ids: list[int] = []
    marked_count = 0
    preserved_trash_count = 0
    preserved_downloads_count = 0
    matched = 0
    stamp = time.time()
    vacuumed = False
    with closing(sqlite3.connect(db, timeout=30, isolation_level=None)) as connection:
        candidate_ids = [asset_id for asset_id, _disposal in _matching_assets(connection, location, normalized)]
        matched = len(candidate_ids)
        for offset in range(0, len(candidate_ids), chunk_size):
            chunk = candidate_ids[offset:offset + chunk_size]
            deleted, marked, trash_count, dl_count = _apply_chunk(
                connection, location, normalized, chunk, stamp,
            )
            deleted_ids.extend(deleted)
            marked_count += marked
            preserved_trash_count += trash_count
            preserved_downloads_count += dl_count
        if deleted_ids or marked_count or vacuum:
            vacuumed = _optimize_after_prune(connection, vacuum=vacuum)
    identities_pruned = 0
    if deleted_ids and hasattr(file_identity.FileIdentityIndex, "prune_assets"):
        with file_identity.FileIdentityIndex(db) as index:
            identities_pruned = index.prune_assets(deleted_ids)
    return PruneResult(
        location=location,
        root=normalized,
        matched=matched,
        deleted=len(deleted_ids),
        marked_vanished=marked_count,
        preserved_trash=preserved_trash_count,
        preserved_active_downloads=preserved_downloads_count,
        identities_pruned=identities_pruned,
        backup_path=created_backup,
        vacuumed=vacuumed,
    )
