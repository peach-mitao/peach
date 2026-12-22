from __future__ import annotations

import logging
import queue
import sqlite3
import threading
import time
import weakref
from contextlib import closing, contextmanager, nullcontext
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from .catalog_rules import is_jav_code, normalise_code_key, sql_is_local_extra
from .entities import normalize_entity_name
from .migrations import readonly_uri
from .regions import infer_region
from .user_messages import UserFacingError

LOGGER = logging.getLogger(__name__)

#: 没给 `timeout` 的写入在进程内写锁上最多排队多久。正常事务都是毫秒到秒级；
#: 等满还没轮到，说明持有者卡在锁里做了不该做的事（比如网盘 IO），排下去只会让全进程写入陪着停。
WRITE_LOCK_SECONDS = 120.0

#: 当前线程是不是后台写入者，见 `in_background`。
_WRITER = threading.local()


class LedgerWriteBusy(UserFacingError, sqlite3.OperationalError):
    """进程内写锁等到期限仍没轮到。仍是 `sqlite3.OperationalError` 且标成 `SQLITE_BUSY`：
    任务重试、结算重试和诊断分类都按「数据库忙」接住它。"""

    status_code = 503

    def __init__(self, seconds: float):
        super().__init__("errors.ledger.writeBusy", {"seconds": round(seconds)})
        self.sqlite_errorcode = sqlite3.SQLITE_BUSY
        self.sqlite_errorname = "SQLITE_BUSY"


class LedgerWriteCorrupt(UserFacingError, sqlite3.DatabaseError):
    """已确认损坏的账本需要先从备份恢复。"""

    status_code = 503

    def __init__(self):
        super().__init__("errors.ledger.writeCorrupt")


def is_ledger_corruption(error: sqlite3.Error) -> bool:
    code = getattr(error, "sqlite_errorcode", 0) & 0xff
    return code in (sqlite3.SQLITE_CORRUPT, sqlite3.SQLITE_NOTADB)


def in_background(target):
    """把线程入口包成后台写入者：它提交的写入只让页面缓存「过期」，读者可以先拿旧值（ADR-0146）。

    没包的线程照旧按前台算：测试、请求处理与显式失效写完就要读到新值。
    """
    def run(*args, **kwargs):
        _WRITER.background = True
        return target(*args, **kwargs)
    return run


@contextmanager
def background_writes():
    """在当前调用作用域内将账本提交标为后台写入，退出时还原原标记以防复用线程池串标。"""
    previous = getattr(_WRITER, "background", False)
    _WRITER.background = True
    try:
        yield
    finally:
        _WRITER.background = previous


def writing_in_background() -> bool:
    return getattr(_WRITER, "background", False)


#: 只读连接缓存上限（KiB），避免多连接放大常驻内存。
READ_CACHE_KIB = 16384
#: 扫描等大批量写入连接的页面缓存上限（KiB）。
SCAN_CACHE_KIB = 65536
#: 写入连接 WAL 日志回收上限（字节），约束扫描后的日志文件膨胀。
JOURNAL_SIZE_LIMIT_BYTES = 64 * 1024 * 1024
#: Web 实例默认复用的只读连接池上限。
DEFAULT_READ_POOL_SIZE = 8


class _ReadConnection(sqlite3.Connection):
    """跟踪只读借用期间创建的游标，归还连接池前统一关闭，避免未读尽游标钉住 WAL。"""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._tracked_cursors: weakref.WeakSet[sqlite3.Cursor] = weakref.WeakSet()

    def cursor(self, *args, **kwargs):
        cursor = super().cursor(*args, **kwargs)
        self._tracked_cursors.add(cursor)
        return cursor

    def close_open_cursors(self) -> None:
        for cursor in list(self._tracked_cursors):
            try:
                cursor.close()
            except sqlite3.Error:
                pass
        self._tracked_cursors.clear()


def configure_connection(
    connection: sqlite3.Connection, *, write: bool = False, cache_kib: int = READ_CACHE_KIB,
) -> sqlite3.Connection:
    """统一配置 SQLite 会话参数；只读连接不发任何写入或检查点 PRAGMA，保持副本只读语义。"""
    try:
        connection.execute(f"PRAGMA cache_size=-{int(cache_kib)}")
        if write:
            connection.execute(f"PRAGMA journal_size_limit={JOURNAL_SIZE_LIMIT_BYTES}")
    except BaseException:
        connection.close()
        raise
    return connection


class LedgerDatabase:
    """Shared SQLite connection and transaction boundary for one Peach app."""

    def __init__(self, db_path: Path, *, media_roots=(), pool_size: int = 0):
        self.db_path = Path(db_path)
        self.media_roots = tuple(media_roots)
        self.write_lock = threading.Lock()
        self.corrupted = False
        self._integrity_lock = threading.Lock()
        self._restore_generation = 0
        self._holder = ("", time.monotonic())
        self.after_commit = lambda: None
        self._pool_size = max(0, int(pool_size))
        self._read_pool: queue.LifoQueue[tuple[int, tuple, sqlite3.Connection]] | None = (
            queue.LifoQueue(maxsize=self._pool_size) if self._pool_size else None
        )
        self._sql_rules = (
            ('is_jav_code', 1, lru_cache(maxsize=32768)(is_jav_code)),
            ('normalise_code_key', 1, lru_cache(maxsize=32768)(normalise_code_key)),
            ('infer_region', 2, lru_cache(maxsize=32768)(infer_region)),
            ('peach_normalize', 1, lru_cache(maxsize=32768)(normalize_entity_name)),
        )
        self._extra_cache = (self.media_roots, self._build_local_extra_fn(self.media_roots))

    @staticmethod
    def _build_local_extra_fn(roots):
        @lru_cache(maxsize=32768)
        def cached(name, path):
            return sql_is_local_extra(name, path, roots)
        return cached

    def connect(self, *, write: bool = False, timeout: float = 30) -> sqlite3.Connection:
        if write and self.corrupted:
            raise LedgerWriteCorrupt()
        target = (
            str(self.db_path)
            if write
            else readonly_uri(self.db_path.resolve())
        )
        kwargs = dict(timeout=timeout, check_same_thread=False, uri=not write)
        if not write:
            kwargs["factory"] = _ReadConnection
        connection = sqlite3.connect(target, **kwargs)
        try:
            connection.row_factory = sqlite3.Row
            configure_connection(connection, write=write)
            roots = tuple(self.media_roots)
            cached_roots, extra_fn = self._extra_cache
            if roots != cached_roots:
                extra_fn = self._build_local_extra_fn(roots)
                self._extra_cache = (roots, extra_fn)
            connection.create_function("peach_is_local_extra", 2, extra_fn, deterministic=True)
            # 产地推断要和 Python 侧同一份实现。SQL 里重写一遍前缀名单的话，账本筛出来的
            # 那批片和页面上标着的产地会从某一次改名单开始悄悄分家。
            # 标签归一化必须两边同一份。SQLite 自带的 lower() 只认 ASCII：西里尔、
            # 罗马数字 Ⅱ 这类字符它原样放过，而写入时用的是 Python 的 casefold，
            # 于是「隐藏这个标签」写进去的值和查询时算出的值对不上，隐藏静默失效。
            for name, arity, function in self._sql_rules:
                connection.create_function(name, arity, function, deterministic=True)
        except BaseException:
            connection.close()
            raise
        return connection

    def enable_read_pool(self, pool_size: int = DEFAULT_READ_POOL_SIZE) -> None:
        """在服务生命周期内启用有界只读连接池，退出时由 `close()` 排空关闭。"""
        size = max(0, int(pool_size))
        if size == self._pool_size:
            return
        self.close()
        self._pool_size = size
        self._read_pool = queue.LifoQueue(maxsize=size) if size else None

    def close(self) -> None:
        """排空并关闭池中全部只读连接，释放文件句柄与 WAL 读快照。"""
        pool = self._read_pool
        if pool is None:
            return
        while True:
            try:
                _gen, _roots, connection = pool.get_nowait()
            except queue.Empty:
                return
            try:
                connection.close()
            except sqlite3.Error:
                pass

    def record_restored(self) -> None:
        """经校验的恢复完成后重新允许写入，并清空只读连接池与本机文件身份缓存。"""
        with self._integrity_lock:
            self._restore_generation += 1
            self.corrupted = False
        self.close()
        from . import file_identity
        file_identity.invalidate(self.db_path)

    @contextmanager
    def _track_integrity(self):
        generation = self._restore_generation
        try:
            yield
        except sqlite3.DatabaseError as error:
            if is_ledger_corruption(error):
                with self._integrity_lock:
                    # 恢复前打开的读连接可能仍读到旧文件。
                    if generation == self._restore_generation:
                        self.corrupted = True
                self.close()
            raise

    def _borrow_read(self) -> tuple[int, tuple, sqlite3.Connection]:
        roots = tuple(self.media_roots)
        generation = self._restore_generation
        pool = self._read_pool
        if pool is not None:
            while True:
                try:
                    cached_gen, cached_roots, connection = pool.get_nowait()
                except queue.Empty:
                    break
                if cached_gen == generation and cached_roots == roots and not self.corrupted:
                    connection.row_factory = sqlite3.Row
                    return cached_gen, cached_roots, connection
                try:
                    connection.close()
                except sqlite3.Error:
                    pass
        return generation, roots, self.connect()

    def _return_read(self, generation: int, roots: tuple, connection: sqlite3.Connection) -> None:
        pool = self._read_pool
        if (pool is None or self.corrupted
                or generation != self._restore_generation or roots != tuple(self.media_roots)):
            connection.close()
            return
        try:
            if isinstance(connection, _ReadConnection):
                connection.close_open_cursors()
            connection.row_factory = sqlite3.Row
            # 显式结束读事务，释放 WAL 读位点，避免阻塞检查点回收。
            connection.rollback()
        except sqlite3.Error:
            connection.close()
            return
        try:
            pool.put_nowait((generation, roots, connection))
        except queue.Full:
            connection.close()

    @contextmanager
    def read_connection(self):
        with self._track_integrity():
            generation, roots, connection = self._borrow_read()
            failed = False
            try:
                yield connection
            except BaseException:
                failed = True
                raise
            finally:
                if failed:
                    connection.close()
                else:
                    self._return_read(generation, roots, connection)

    @contextmanager
    def write_transaction(self, *, notify: bool = True, timeout: float | None = None):
        """写事务。`notify=False` 的写入不触发 `after_commit`。

        `after_commit` 在服务里是清聚合缓存。任务中心的心跳与进度每两秒写一行
        `task_run`，它和馆藏数据没有任何关系；跟着清一次缓存，等于让首页、统计和
        复核页在每个长任务运行期间全程失去缓存。

        `timeout` 给可以放弃的写入用：进程内的写锁与 SQLite 的写锁各最多等这么久。
        不传则进程内最多排队 `WRITE_LOCK_SECONDS`、SQLite 等 30 秒。进程内等不到抛
        `LedgerWriteBusy`，它也是 `sqlite3.OperationalError`，与 SQLite 自己等超时按同一种
        暂时故障处理；超时发生在拿连接之前，这次写入一行都不会落。
        """
        from .task_control import operation
        with operation() if notify else nullcontext():
            with self._write_transaction(notify=notify, timeout=timeout) as connection:
                yield connection

    @contextmanager
    def _write_transaction(self, *, notify: bool, timeout: float | None):
        wait = WRITE_LOCK_SECONDS if timeout is None else timeout
        if not self.write_lock.acquire(timeout=wait):
            if timeout is None:
                # 自定期限的调用方（任务进度）自己决定记不记；默认期限等满说明持有者卡住了，记下是谁。
                holder, since = self._holder
                LOGGER.warning("Ledger write lock still held by thread %s after %.0f s (held for %.0f s); "
                               "this write was not applied", holder, wait, time.monotonic() - since)
            raise LedgerWriteBusy(wait)
        self._holder = (threading.current_thread().name, time.monotonic())
        try:
            options = {} if timeout is None else {"timeout": timeout}
            with self._track_integrity(), closing(self.connect(write=True, **options)) as connection:
                with connection:
                    yield connection
                    if self.corrupted:
                        raise LedgerWriteCorrupt()
                if notify:
                    self.after_commit()
        finally:
            self.write_lock.release()


@dataclass(frozen=True)
class MediaAsset:
    id: int
    path: str | None
    snapshot_path: str | None
    location: str | None = None
    name: str | None = None
    duration: float | None = None
    size: int | None = None


class LedgerRepository:
    def __init__(self, database: Path | LedgerDatabase):
        self.database = (
            database if isinstance(database, LedgerDatabase) else LedgerDatabase(database)
        )
        self.db_path = self.database.db_path

    def media_asset(self, asset_id: int) -> MediaAsset | None:
        with self.database.read_connection() as connection:
            row = connection.execute(
                "SELECT id,path,snapshot_path,location,name,duration,size "
                "FROM asset WHERE id=?",
                (asset_id,),
            ).fetchone()
        if row is None:
            return None
        return MediaAsset(
            row["id"],
            row["path"],
            row["snapshot_path"],
            row["location"],
            row["name"],
            row["duration"],
            row["size"],
        )
