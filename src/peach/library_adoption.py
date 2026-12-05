"""Read-only inventory of an existing library before any adoption is attempted.

The preview deliberately does not call the scanner or the processing pipeline: both
persist state.  It uses their path mapping and NFO matching rules, then compares the
evidence with the current ledger in a single read transaction.
"""
from __future__ import annotations

import hashlib
import json
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path, PureWindowsPath

from .catalog_rules import release_code_from_filename, same_release_code
from .library_nfo import SidecarIndex, read_nfo
from .library_processing_scope import _directory_target
from .scan import _relative_directory, _walk
from .user_messages import UserValueError


FIELDS = {
    'id': 'code', 'title': 'catalog_title', 'original_title': 'original_title',
    'maker': 'studio', 'series': 'series', 'release_date': 'release_date',
}
ROW_LIMIT = 200
GROUPS = frozenset({'metadata', 'covers'})


def _existing(connection, location, root):
    """Include case-only duplicates so a preview never silently chooses an identity."""
    found = {}
    declared = PureWindowsPath(root)
    for row in connection.execute(
            "SELECT id,path,medium,disposal,code,catalog_title,original_title,studio,series,release_date "
            "FROM asset WHERE location=? ORDER BY id", (location,)):
        path = PureWindowsPath(row['path'])
        if path.is_relative_to(declared):
            found.setdefault(str(path).casefold(), []).append(dict(row))
    return found


def _fields(payload, asset):
    result = {'fill': [], 'same': [], 'conflict': []}
    for source, column in FIELDS.items():
        proposed = str(payload.get(source) or '').strip()
        if not proposed:
            continue
        current = str(asset.get(column) or '').strip() if asset else ''
        category = ('fill' if not current else 'same' if current.casefold() == proposed.casefold()
                    else 'conflict')
        result[category].append(column)
    return result


def _observe(digest, *values):
    digest.update(json.dumps(values, ensure_ascii=False, sort_keys=True, default=str).encode('utf-8'))
    digest.update(b'\n')


def _nfo_evidence(nfo, video, path, asset, status, counts, reasons, digest):
    fields = {'fill': [], 'same': [], 'conflict': []}
    if not nfo:
        reasons['no_nfo'] += 1
        return fields, ''
    error = ''
    try:
        payload, raw = read_nfo(nfo)
        filename_code = release_code_from_filename(video.name)
        if payload['id'] and filename_code and not same_release_code(payload['id'], filename_code):
            error = 'nfo_code_conflict'
        elif asset and payload['id'] and asset['code'] and not same_release_code(payload['id'], asset['code']):
            error = 'nfo_code_conflict'
        elif status not in {'path_conflict', 'ledger_conflict'}:
            fields = _fields(payload, asset)
            counts['nfo_usable'] += 1
        _observe(digest, 'nfo', path, hashlib.sha256(raw).hexdigest())
    except (OSError, ValueError, ET.ParseError):
        error = 'nfo_unreadable'
    if error:
        reasons[error] += 1
        try:
            stat = nfo.stat()
            _observe(digest, 'nfo_error', path, stat.st_size, stat.st_mtime_ns)
        except OSError:
            pass
    return fields, error


def _poster_evidence(posters, path, counts, reasons, digest):
    if posters:
        counts['with_poster'] += 1
    else:
        reasons['no_poster'] += 1
    for poster in posters:
        try:
            stat = poster.stat()
            _observe(digest, 'poster', path, poster.name, stat.st_size, stat.st_mtime_ns)
        except OSError:
            reasons['poster_unreadable'] += 1


def _video_row(video, path, matches, index, groups, counts, reasons, digest):
    counts['videos'] += 1
    asset = matches[0] if len(matches) == 1 else None
    status = ('path_conflict' if len(matches) > 1 else
              'registered' if asset and asset['medium'] == 'video' and not asset['disposal'] else
              'ledger_conflict' if asset else 'unregistered')
    counts[status] += 1
    if status in {'path_conflict', 'ledger_conflict'}:
        reasons[status] += 1
    nfo, posters = index.for_video(video)
    fields, error = _nfo_evidence(nfo, video, path, asset, status, counts, reasons, digest) if 'metadata' in groups else (
        {'fill': [], 'same': [], 'conflict': []}, '')
    if 'covers' in groups:
        _poster_evidence(posters, path, counts, reasons, digest)
    try:
        stat = video.stat()
        _observe(digest, 'video', path, stat.st_size, stat.st_mtime_ns)
    except OSError:
        reasons['video_unreadable'] += 1
    if fields['fill']:
        counts['metadata_fill'] += 1
    if fields['conflict']:
        counts['metadata_conflict'] += 1
    _observe(digest, 'ledger', path, matches)
    return {'path': path, 'asset_id': asset['id'] if asset else None,
            'status': status, 'nfo': bool(nfo), 'poster': bool(posters),
            'nfo_error': error, 'fields': fields}


def _directory_index(target, directory_path, entries):
    from .smb_media import SmbResource
    relative = _relative_directory(directory_path, target)
    base = target.joinpath(*relative) if isinstance(target, SmbResource) else Path(directory_path)
    files = {entry.name.casefold(): base / entry.name for entry in entries
             if not (hasattr(entry, 'is_symlink') and entry.is_symlink())}
    return relative, SidecarIndex(files)


def preview(config, connection, directory, groups=None):
    """Inventory local evidence without persisting a plan or changing media/ledger."""
    if groups is None:
        groups = ['metadata', 'covers']
    if (not isinstance(groups, list) or not groups or any(
            not isinstance(group, str) or group not in GROUPS for group in groups)):
        raise UserValueError('api.libraryAdoption.groupsInvalid')
    groups = sorted(set(groups))
    _libraries, root_id, info, selected, target = _directory_target(config, directory)
    location = info['location']
    ledger = _existing(connection, location, info['root'])
    counts = Counter({key: 0 for key in (
        'videos', 'registered', 'unregistered', 'path_conflict', 'ledger_conflict',
        'nfo_usable', 'with_poster', 'metadata_fill', 'metadata_conflict')})
    reasons = Counter()
    rows, errors = [], []
    digest = hashlib.sha256()
    _observe(digest, 'scope', str(selected), groups)
    for directory_path, entries in _walk(target, onerror=lambda error: errors.append(str(error))):
        relative, index = _directory_index(target, directory_path, entries)
        for video in sorted(index.videos, key=lambda item: item.name.casefold()):
            path = str(PureWindowsPath(selected, *relative, video.name))
            row = _video_row(video, path, ledger.get(path.casefold(), []), index,
                             groups, counts, reasons, digest)
            if len(rows) < ROW_LIMIT:
                rows.append(row)
    if errors:
        reasons['directory_unreadable'] = len(errors)
    return {'directory': str(selected), 'root_id': root_id, 'location': location,
            'groups': groups, 'counts': dict(counts), 'reasons': dict(reasons), 'rows': rows,
            'truncated': counts['videos'] > len(rows), 'fingerprint': digest.hexdigest(),
            'complete': not errors}


def w_library_adoption_preview(contract, body):
    from .settings_file import active
    if not isinstance(body, dict) or not isinstance(body.get('directory'), str):
        raise UserValueError('api.libraryProcessing.directoryOutsideLibrary')
    with contract.read_connection() as connection:
        return preview(active(), connection, body['directory'], body.get('groups'))
