"""按同目录的明确命名关系，为一部视频列出可一起整理的旁挂文件。"""
from __future__ import annotations

import os
from pathlib import PureWindowsPath

from .catalog_rules import release_code_from_filename, same_release_code
from .library_nfo import POSTER_EXTENSIONS
from .scan import VIDEO
from .subtitles import EXACT, SUFFIX, pair, subtitle_format


def file_names(directory) -> list[str]:
    """只列普通文件；保留实际大小写，且不跟随可能逃出媒体根的符号链接。"""
    from .smb_media import SmbResource
    if isinstance(directory, SmbResource):
        return [entry.name for entry in directory.scandir()
                if not entry.is_dir and not entry.is_symlink]
    with os.scandir(directory) as entries:
        return [entry.name for entry in entries if entry.is_file(follow_symlinks=False)]


def _candidate(name: str, source: PureWindowsPath, videos: list[str], code: str,
               ambiguous_stem: bool) -> tuple[str, str, bool]:
    """判断一个文件属于视频、没有足够证据，还是无关。"""
    path = PureWindowsPath(name)
    stem, suffix = path.stem.casefold(), path.suffix.lower()
    if subtitle_format(name):
        matched, rule = pair(name, videos)
        if matched == source.name and rule in {EXACT, SUFFIX}:
            return 'subtitle', path.stem[len(source.stem):] + path.suffix, ambiguous_stem
        uncertain = rule not in {EXACT, SUFFIX} and bool(code) and same_release_code(
            code, release_code_from_filename(path.stem))
        return '', '', uncertain
    if suffix != '.nfo' and suffix not in POSTER_EXTENSIONS:
        return '', '', False
    kind = 'nfo' if suffix == '.nfo' else 'artwork'
    if stem == source.stem.casefold():
        return kind, path.suffix, ambiguous_stem
    if suffix in POSTER_EXTENSIONS and stem == (source.stem + '-poster').casefold():
        return kind, '-poster' + path.suffix, ambiguous_stem
    if (stem in {'poster', 'folder', 'cover'} and suffix in POSTER_EXTENSIONS
            or stem == 'movie' and suffix == '.nfo'):
        return (kind, name, False) if len(videos) == 1 else ('', '', True)
    uncertain = bool(code) and same_release_code(code, release_code_from_filename(path.stem))
    return '', '', uncertain


def members(video_path: str, target_path: str, names: list[str]) -> tuple[list[dict], list[str]]:
    """返回 `(确定关联且需要移动的文件, 待确认的同目录候选)`。

    字幕只接受同名或可剥已知语言尾缀；仅同番号、共享封面或多视频目录里的通用封面
    没有足够证据决定归属，留给使用者先整理名称再预览。
    """
    source = PureWindowsPath(video_path)
    target = PureWindowsPath(target_path)
    videos = [name for name in names if PureWindowsPath(name).suffix.lower() in VIDEO]
    ambiguous_stem = sum(PureWindowsPath(name).stem.casefold() == source.stem.casefold()
                         for name in videos) > 1
    code = release_code_from_filename(source.name)
    known: list[dict] = []
    pending: list[str] = []
    for name in sorted(names, key=str.casefold):
        if name == source.name or name in videos:
            continue
        kind, tail, uncertain = _candidate(name, source, videos, code, ambiguous_stem)
        if uncertain:
            pending.append(str(source.parent / name))
        elif kind and tail:
            next_name = tail if tail == name else target.stem + tail
            old = str(source.parent / name)
            new = str(target.parent / next_name)
            if old != new:
                known.append({'kind': kind, 'current_path': old, 'target_path': new})
    return known, pending
