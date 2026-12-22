"""本机文件身份缓存：以独立 SQLite 存储索引，改名或同卷移动后保留影片 ID。"""
from __future__ import annotations

import logging
import os
import sqlite3
import sys
import time
from collections.abc import Callable, Iterable
from pathlib import Path

from .update_tasks import state_for

LOGGER = logging.getLogger(__name__)

CACHE_NAME = 'local-file-identities.sqlite'
_LEGACY_JSON_NAME = 'local-file-identities.json'
_NETWORK_FSTYPES = frozenset({'cifs', 'smb3'})
_MOUNTINFO_TTL = 30.0
_mountinfo_cache: tuple[float, tuple[tuple[str, str, str, str, frozenset[str]], ...]] | None = None

_SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS file_identity (
  asset_id INTEGER PRIMARY KEY,
  location TEXT NOT NULL,
  path TEXT NOT NULL,
  root_id TEXT NOT NULL DEFAULT '',
  native_path TEXT NOT NULL DEFAULT '',
  volume_key TEXT NOT NULL,
  ino TEXT NOT NULL,
  size INTEGER NOT NULL,
  mtime_ns INTEGER NOT NULL,
  birthtime_ns INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_file_identity_match
  ON file_identity(volume_key, ino, size, mtime_ns, birthtime_ns);
CREATE INDEX IF NOT EXISTS idx_file_identity_root
  ON file_identity(root_id);
"""

_UPSERT_SQL = """
INSERT INTO file_identity(
  asset_id, location, path, root_id, native_path, volume_key, ino, size, mtime_ns, birthtime_ns
) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
ON CONFLICT(asset_id) DO UPDATE SET
  location=excluded.location,
  path=excluded.path,
  root_id=excluded.root_id,
  native_path=excluded.native_path,
  volume_key=excluded.volume_key,
  ino=excluded.ino,
  size=excluded.size,
  mtime_ns=excluded.mtime_ns,
  birthtime_ns=excluded.birthtime_ns
WHERE file_identity.location!=excluded.location
   OR file_identity.path!=excluded.path
   OR file_identity.root_id!=excluded.root_id
   OR file_identity.native_path!=excluded.native_path
   OR file_identity.volume_key!=excluded.volume_key
   OR file_identity.ino!=excluded.ino
   OR file_identity.size!=excluded.size
   OR file_identity.mtime_ns!=excluded.mtime_ns
   OR file_identity.birthtime_ns!=excluded.birthtime_ns
"""


def cache_path(db: str | os.PathLike[str]) -> Path:
    return state_for(Path(db)).parent / CACHE_NAME


def invalidate(db: str | os.PathLike[str]) -> None:
    """账本恢复或外部同步替换后清空本机文件身份缓存，避免旧映射误接回。"""
    base = cache_path(db)
    for target in (base, Path(str(base) + '-wal'), Path(str(base) + '-shm'),
                   base.with_name(_LEGACY_JSON_NAME)):
        try:
            target.unlink(missing_ok=True)
        except OSError:
            LOGGER.warning('Could not remove file identity cache file: %s', target)


def _unescape_mountinfo(value: str) -> str:
    return (value.replace('\\040', ' ')
                 .replace('\\011', '\t')
                 .replace('\\012', '\n')
                 .replace('\\134', '\\'))


def parse_mountinfo(text: str) -> tuple[tuple[str, str, str, str, frozenset[str]], ...]:
    """解析 `/proc/self/mountinfo`，按挂载点长度与出现顺序降序返回（同挂载点取最后叠加项）。"""
    indexed: list[tuple[int, tuple[str, str, str, str, frozenset[str]]]] = []
    for order, line in enumerate(text.splitlines()):
        left, sep, right = line.partition(' - ')
        if not sep:
            continue
        left_fields = left.split()
        right_fields = right.split()
        if len(left_fields) < 6 or len(right_fields) < 3:
            continue
        mount_root = _unescape_mountinfo(left_fields[3])
        mount_point = _unescape_mountinfo(left_fields[4])
        mount_opts = left_fields[5].split(',')
        fstype = right_fields[0]
        source = _unescape_mountinfo(right_fields[1])
        super_opts = right_fields[2].split(',')
        options = frozenset(opt.split('=', 1)[0] for opt in (*mount_opts, *super_opts) if opt)
        indexed.append((order, (mount_point, mount_root, fstype, source, options)))
    indexed.sort(key=lambda item: (len(item[1][0]), item[0]), reverse=True)
    return tuple(entry for _order, entry in indexed)


def _linux_mountinfo() -> tuple[tuple[str, str, str, str, frozenset[str]], ...]:
    global _mountinfo_cache
    if not sys.platform.startswith('linux'):
        return ()
    now = time.monotonic()
    if _mountinfo_cache is not None and now - _mountinfo_cache[0] < _MOUNTINFO_TTL:
        return _mountinfo_cache[1]
    try:
        parsed = parse_mountinfo(Path('/proc/self/mountinfo').read_text(encoding='utf-8'))
    except OSError:
        parsed = ()
    _mountinfo_cache = (now, parsed)
    return parsed


def _matching_mount(native_path: str, entries: Iterable[tuple[str, str, str, str, frozenset[str]]]):
    normalized = native_path.rstrip('/') or '/'
    for entry in entries:
        mount_point = entry[0].rstrip('/') or '/'
        if mount_point == '/' or normalized == mount_point or normalized.startswith(mount_point + '/'):
            return entry
    return None


def volume_key_for(stat, *, native=None, mountinfo=None) -> str | None:
    """计算稳定的卷标识：本地盘使用 `st_dev`，Linux CIFS 挂载核验 `serverino` 后使用共享来源标识。"""
    if not getattr(stat, 'st_ino', 0):
        return None
    if native is not None:
        entries = _linux_mountinfo() if mountinfo is None else mountinfo
        if entries:
            matched = _matching_mount(os.fspath(native), entries)
            if matched is not None and matched[2].lower() in _NETWORK_FSTYPES:
                _mount_point, mount_root, _fstype, source, options = matched
                if 'noserverino' in options or 'serverino' not in options:
                    return None
                return f'smb:{source}:{mount_root}'
    return f'dev:{stat.st_dev}'


def fingerprint(stat, *, native=None, mountinfo=None) -> tuple[str, str, int, int, int] | None:
    volume = volume_key_for(stat, native=native, mountinfo=mountinfo)
    if volume is None:
        return None
    return (volume, str(stat.st_ino), int(stat.st_size), int(stat.st_mtime_ns),
            int(getattr(stat, 'st_birthtime_ns', 0)))


def missing(path, *, root=None) -> bool:
    """只有根在线且盘上明确答「没有这个文件」才算没了；根脱盘、读不了或超时都按不确定，不接回。

    stat 交给可终止的读取子进程：扫描与推送发现的线程不能卡在挂死的挂载上。
    """
    from . import media_io
    if root is not None:
        try:
            media_io.file_stat(root)
        except OSError:
            return False
    try:
        media_io.file_stat(path)
    except FileNotFoundError:
        return True
    except OSError:
        return False
    return False


class FileIdentityIndex:
    """按资产主键与文件身份建立索引的本机 SQLite 缓存，仅做增量读写。"""

    def __init__(
        self,
        db: str | os.PathLike[str],
        *,
        resolve_native: Callable[[str, str], tuple[Path | None, Path | None]] | None = None,
        root_id: str = '',
        mountinfo=None,
    ):
        self.path = cache_path(db)
        self.root_id = str(root_id or '')
        self._resolve_native = resolve_native
        self._mountinfo = mountinfo
        self._connection: sqlite3.Connection | None = None
        self.dirty: dict[int, tuple[int, str, str, str, str, str, str, int, int, int]] = {}
        self._dirty_by_fp: dict[tuple[str, str, int, int, int], dict[int, dict]] = {}

    def __enter__(self) -> FileIdentityIndex:
        return self

    def __exit__(self, *_exc) -> None:
        self.close()

    def close(self) -> None:
        connection, self._connection = self._connection, None
        if connection is not None:
            try:
                connection.close()
            except sqlite3.Error:
                pass

    def _reset_corrupt(self, error: sqlite3.Error) -> None:
        LOGGER.warning('Resetting unreadable file identity cache %s: %s', self.path, error)
        self.close()
        for target in (self.path, Path(str(self.path) + '-wal'), Path(str(self.path) + '-shm')):
            try:
                target.unlink(missing_ok=True)
            except OSError:
                pass

    @staticmethod
    def _ensure_schema(connection: sqlite3.Connection) -> None:
        connection.executescript(_SCHEMA_SQL)
        columns = {row[1] for row in connection.execute('PRAGMA table_info(file_identity)')}
        if 'native_path' not in columns:
            connection.execute("ALTER TABLE file_identity ADD COLUMN native_path TEXT NOT NULL DEFAULT ''")

    def _connect(self, *, create: bool = True) -> sqlite3.Connection | None:
        if self._connection is not None:
            return self._connection
        if not create and not self.path.is_file():
            return None
        self.path.parent.mkdir(parents=True, exist_ok=True)
        for attempt in range(2):
            connection = None
            try:
                connection = sqlite3.connect(self.path, timeout=10)
                connection.execute('PRAGMA journal_mode=WAL')
                connection.execute('PRAGMA synchronous=NORMAL')
                connection.execute('PRAGMA temp_store=MEMORY')
                self._ensure_schema(connection)
                self._connection = connection
                return connection
            except sqlite3.Error as error:
                if connection is not None:
                    try:
                        connection.close()
                    except sqlite3.Error:
                        pass
                self._reset_corrupt(error)
                if not create or attempt == 1:
                    return None
        return None

    def _matches_for(self, fp: tuple[str, str, int, int, int]) -> list[dict]:
        found: dict[int, dict] = {}
        connection = self._connect(create=False)
        if connection is not None:
            try:
                rows = connection.execute(
                    'SELECT asset_id, location, path, root_id, native_path FROM file_identity '
                    'WHERE volume_key=? AND ino=? AND size=? AND mtime_ns=? AND birthtime_ns=?',
                    fp,
                ).fetchall()
            except sqlite3.Error as error:
                self._reset_corrupt(error)
                rows = []
            for asset_id, location, path, root_id, native_path in rows:
                if asset_id not in self.dirty:
                    found[int(asset_id)] = dict(
                        id=int(asset_id), location=location, path=path, root_id=root_id,
                        native=native_path,
                    )
        for asset_id, row in self._dirty_by_fp.get(fp, {}).items():
            found[asset_id] = row
        return list(found.values())

    def _fallback_online_root(self, native_path: Path) -> Path | None:
        """目录改名后旧根已离开配置时，核验旧路径所在挂载卷在线，避免脱盘误接回。"""
        entries = _linux_mountinfo() if self._mountinfo is None else self._mountinfo
        if entries:
            matched = _matching_mount(os.fspath(native_path), entries)
            if matched is None:
                return None
            return Path(matched[0])
        anchor = native_path.anchor
        return Path(anchor) if anchor else native_path.parent

    def _resolve_candidate(self, row: dict) -> tuple[Path | None, Path | None]:
        if 'explicit_native' in row:
            return Path(row['explicit_native']), row.get('root')
        if self._resolve_native is not None:
            resolved, root = self._resolve_native(row['location'], row['path'])
            if resolved is not None:
                return resolved, root
        stored = row.get('native') or ''
        if not stored:
            return None, None
        candidate = Path(stored)
        return candidate, self._fallback_online_root(candidate)

    def relocate(
        self,
        connection,
        location: str,
        path: str,
        native,
        stat,
        *,
        previous=None,
        known_registered: bool = False,
    ) -> bool:
        """只接回唯一、旧路径已消失的系统文件身份或本机移动事件。"""
        if not known_registered and connection.execute(
            'SELECT 1 FROM asset WHERE location=? AND path=?', (location, path)
        ).fetchone():
            return False
        if previous:
            old_location, old_path, old_native = previous
            record = connection.execute(
                'SELECT id FROM asset WHERE location=? AND path=?', (old_location, old_path)
            ).fetchone()
            candidates = (
                [dict(id=record[0], location=old_location, path=old_path,
                      explicit_native=str(old_native), root=None)]
                if record else []
            )
        else:
            fp = fingerprint(stat, native=native, mountinfo=self._mountinfo)
            candidates = self._matches_for(fp) if fp is not None else []
        matches = []
        for row in candidates:
            old_native, old_root = self._resolve_candidate(row)
            if old_native is not None and missing(old_native, root=old_root):
                matches.append(row)
        if len(matches) != 1:
            return False
        row = matches[0]
        changed = connection.execute(
            "UPDATE asset SET location=?,path=?,name=?,disposal=NULL WHERE id=? AND location=? AND path=? "
            "AND (disposal IS NULL OR disposal='vanished')",
            (location, path, Path(native).name, row['id'], row['location'], row['path']),
        ).rowcount
        return bool(changed)

    def observe(
        self,
        connection,
        location: str,
        path: str,
        native,
        stat,
        *,
        asset_id: int | None = None,
        root_id: str | None = None,
    ) -> None:
        fp = fingerprint(stat, native=native, mountinfo=self._mountinfo)
        if fp is None:
            return
        if asset_id is None:
            row = connection.execute(
                'SELECT id FROM asset WHERE location=? AND path=?', (location, path)
            ).fetchone()
            if not row:
                return
            asset_id = int(row[0])
        else:
            asset_id = int(asset_id)
        effective_root = self.root_id if root_id is None else str(root_id)
        native_text = os.fspath(native)
        previous = self.dirty.get(asset_id)
        if previous is not None:
            old_fp = previous[5:]
            bucket = self._dirty_by_fp.get(old_fp)
            if bucket is not None:
                bucket.pop(asset_id, None)
                if not bucket:
                    self._dirty_by_fp.pop(old_fp, None)
        record = (asset_id, location, path, effective_root, native_text, *fp)
        self.dirty[asset_id] = record
        self._dirty_by_fp.setdefault(fp, {})[asset_id] = dict(
            id=asset_id, location=location, path=path, root_id=effective_root, native=native_text,
        )

    def save(self) -> None:
        if not self.dirty:
            return
        connection = self._connect(create=True)
        if connection is None:
            return
        try:
            with connection:
                connection.executemany(_UPSERT_SQL, self.dirty.values())
        except sqlite3.Error as error:
            self._reset_corrupt(error)
            connection = self._connect(create=True)
            if connection is None:
                return
            with connection:
                connection.executemany(_UPSERT_SQL, self.dirty.values())
        self.dirty.clear()
        self._dirty_by_fp.clear()
        legacy_json = self.path.with_name(_LEGACY_JSON_NAME)
        if legacy_json.is_file():
            try:
                legacy_json.unlink(missing_ok=True)
            except OSError:
                pass

    def prune_assets(self, asset_ids: Iterable[int]) -> int:
        ids = [int(value) for value in asset_ids]
        if not ids:
            return 0
        connection = self._connect(create=False)
        if connection is None:
            return 0
        removed = 0
        try:
            with connection:
                for offset in range(0, len(ids), 900):
                    batch = ids[offset:offset + 900]
                    removed += connection.execute(
                        'DELETE FROM file_identity WHERE asset_id IN (' + ','.join('?' * len(batch)) + ')',
                        batch,
                    ).rowcount
        except sqlite3.Error as error:
            self._reset_corrupt(error)
            return 0
        return removed
