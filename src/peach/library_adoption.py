"""Preview, adopt, and safely roll back a registered existing library.

The preview deliberately does not call the scanner or the processing pipeline: both
persist state.  It uses their path mapping and NFO matching rules, then compares the
evidence with the current ledger in a single read transaction.
"""
from __future__ import annotations

import hashlib
import json
import os
import time
import uuid
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path, PureWindowsPath

from .catalog_rules import release_code_from_filename, same_release_code
from .library_nfo import SidecarIndex, read_nfo
from .library_processing_scope import _directory_target
from .scan import _relative_directory, _walk, _upsert_records, _scan_stamps
from .user_messages import UserValueError
from .field_owners import owner_of, write_owned_fields


FIELDS = {
    'id': 'code', 'title': 'catalog_title', 'original_title': 'original_title',
    'maker': 'studio', 'series': 'series', 'release_date': 'release_date',
}
ROW_LIMIT = 200
GROUPS = frozenset({'metadata', 'covers', 'cast', 'playback', 'favorites', 'ratings'})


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


def _video_row(connection, video, path, matches, index, groups, counts, reasons, digest, remote=None):
    counts['videos'] += 1
    asset = matches[0] if len(matches) == 1 else None
    status = ('path_conflict' if len(matches) > 1 else
              'registered' if asset and asset['medium'] == 'video' and not asset['disposal'] else
              'ledger_conflict' if asset else 'unregistered')
    counts[status] += 1
    if status in {'path_conflict', 'ledger_conflict'}:
        reasons[status] += 1
    nfo, posters = index.for_video(video)
    fields, error = _nfo_evidence(nfo, video, path, asset, status, counts, reasons, digest) if any(
        group in groups for group in ('metadata', 'cast')) else (
        {'fill': [], 'same': [], 'conflict': []}, '')
    if 'metadata' not in groups:
        fields = {'fill': [], 'same': [], 'conflict': []}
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
    remote_fields = {'fill': [], 'same': [], 'conflict': []}
    if remote is not None:
        from .library_adoption_remote import metadata
        projected = dict(asset or {})
        if status in {'registered', 'unregistered'} and not error and nfo and 'metadata' in groups:
            try:
                local, _raw = read_nfo(nfo)
                for source, column in FIELDS.items():
                    if not projected.get(column) and local.get(source):
                        projected[column] = local[source]
            except (OSError, ValueError, ET.ParseError):
                pass
        remote_fields = _fields(metadata(remote), projected) if 'metadata' in groups else remote_fields
        if remote_fields['conflict']:
            counts['remote_metadata_conflict'] += 1
        if remote_fields['fill']:
            counts['remote_metadata_fill'] += 1
        counts['remote_matched'] += 1
    planned = (_additional_evidence(connection, asset, nfo, remote, groups, counts)
               if status in {'registered', 'unregistered'} else
               {'cast': 0, 'playback': 0, 'favorites': 0, 'ratings': 0})
    _observe(digest, 'ledger', path, matches)
    return {'path': path, 'asset_id': asset['id'] if asset else None,
            'status': status, 'nfo': bool(nfo), 'poster': bool(posters),
            'nfo_error': error, 'fields': fields, 'remote_fields': remote_fields,
            'remote': remote is not None, 'planned': planned}


def _additional_evidence(connection, asset, nfo, remote, groups, counts):
    """Show planned non-metadata imports and conflicts without writing to the ledger."""
    planned = {'cast': 0, 'playback': 0, 'favorites': 0, 'ratings': 0}
    if 'cast' in groups:
        from .entities import resolve_entity
        names = []
        if nfo:
            try:
                payload, _raw = read_nfo(nfo)
                names.extend(actor.get('japanese_name') for actor in payload.get('actresses', [])
                             if isinstance(actor, dict))
            except (OSError, ValueError, ET.ParseError):
                pass
        if remote:
            names.extend(person.get('Name') for person in remote.get('People', [])
                         if isinstance(person, dict) and person.get('Type') == 'Actor')
        for name in dict.fromkeys(value.strip() for value in names
                                  if isinstance(value, str) and value.strip()):
            entity = resolve_entity(connection, 'performer', name)
            if entity and asset and connection.execute(
                    "SELECT 1 FROM asset_entity WHERE asset_id=? AND entity_id=? AND role='performer'",
                    (asset['id'], entity['id'])).fetchone():
                continue
            planned['cast'] += 1
            counts['cast_planned'] += 1
    data = remote.get('UserData') if remote else None
    if not isinstance(data, dict):
        return planned
    if 'playback' in groups:
        from datetime import datetime
        values = {}
        if isinstance(data.get('PlayCount'), int) and data['PlayCount'] > 0:
            values['play_count'] = data['PlayCount']
        if isinstance(data.get('PlayedPercentage'), (int, float)) and 0 < data['PlayedPercentage'] <= 100:
            values['max_reached'] = data['PlayedPercentage'] / 100
        ticks, runtime = data.get('PlaybackPositionTicks'), remote.get('RunTimeTicks')
        if isinstance(ticks, int) and isinstance(runtime, int) and 0 < ticks <= runtime:
            values['leave_ratio'] = ticks / runtime
        if isinstance(data.get('LastPlayedDate'), str) and data['LastPlayedDate']:
            try:
                values['last_played'] = datetime.fromisoformat(
                    data['LastPlayedDate'].replace('Z', '+00:00')).timestamp()
            except ValueError:
                pass
        for column in values:
            if asset and connection.execute(f'SELECT {column} FROM asset WHERE id=?',
                                            (asset['id'],)).fetchone()[0] not in (None, 0):
                counts['playback_conflict'] += 1
            else:
                planned['playback'] += 1
                counts['playback_planned'] += 1
    if 'ratings' in groups and isinstance(data.get('Rating'), (int, float)) and 0 < data['Rating'] <= 10:
        current = connection.execute('SELECT rating FROM asset WHERE id=?',
                                     (asset['id'],)).fetchone()[0] if asset else None
        if current is None:
            planned['ratings'] = 1
            counts['ratings_planned'] += 1
        elif current != int(round(data['Rating'] * 10)):
            counts['ratings_conflict'] += 1
    if 'favorites' in groups and data.get('IsFavorite') is True:
        from .web_activity import DEFAULT_PROFILE_ID
        current = connection.execute(
            'SELECT liked FROM asset_preference WHERE profile_id=? AND asset_id=?',
            (DEFAULT_PROFILE_ID, asset['id'])).fetchone() if asset else None
        if current is None:
            planned['favorites'] = 1
            counts['favorites_planned'] += 1
        elif current[0] != 1:
            counts['favorites_conflict'] += 1
    return planned


def _directory_index(target, directory_path, entries):
    from .smb_media import SmbResource
    relative = _relative_directory(directory_path, target)
    base = target.joinpath(*relative) if isinstance(target, SmbResource) else Path(directory_path)
    files, duplicates = {}, set()
    for entry in entries:
        if hasattr(entry, 'is_symlink') and entry.is_symlink():
            continue
        key = entry.name.casefold()
        if key in files:
            duplicates.add(key)
        else:
            files[key] = base / entry.name
    return relative, SidecarIndex(files), duplicates


def preview(config, connection, directory, groups=None, source=None, *, remote_items=None):
    """Inventory local evidence without persisting a plan or changing media/ledger."""
    if groups is None:
        groups = ['metadata', 'covers']
    if (not isinstance(groups, list) or not groups or any(
            not isinstance(group, str) or group not in GROUPS for group in groups)):
        raise UserValueError('api.libraryAdoption.groupsInvalid')
    groups = sorted(set(groups))
    _libraries, root_id, info, selected, target = _directory_target(config, directory)
    if source is not None and remote_items is None:
        from .library_adoption_remote import fetch
        remote_items = fetch(source, str(selected))
    if any(group in groups for group in ('playback', 'favorites', 'ratings')) and remote_items is None:
        raise UserValueError('api.libraryAdoption.sourceRequired')
    location = info['location']
    ledger = _existing(connection, location, info['root'])
    counts = Counter({key: 0 for key in (
        'videos', 'registered', 'unregistered', 'path_conflict', 'ledger_conflict',
        'nfo_usable', 'with_poster', 'metadata_fill', 'metadata_conflict')})
    reasons = Counter()
    rows, errors = [], []
    digest = hashlib.sha256()
    _observe(digest, 'scope', str(selected), groups)
    if remote_items is not None:
        _observe(digest, 'remote_scope', remote_items['kind'], remote_items['url'], remote_items['root'],
                 source.get('user_id') if source else '')
        for key, item in sorted(remote_items['items'].items()):
            _observe(digest, 'remote_item', key, item)
        _observe(digest, 'remote_unmatched', remote_items['unmatched'],
                 sorted(remote_items['duplicates']))
        reasons['remote_unmatched'] = remote_items['unmatched']
        reasons['remote_duplicate'] = len(remote_items['duplicates'])
    for directory_path, entries in _walk(target, onerror=lambda error: errors.append(str(error))):
        relative, index, duplicates = _directory_index(target, directory_path, entries)
        if duplicates:
            errors.append(str(directory_path))
            reasons['case_only_duplicates'] += len(duplicates)
        for video in sorted(index.videos, key=lambda item: item.name.casefold()):
            path = str(PureWindowsPath(selected, *relative, video.name))
            row = _video_row(connection, video, path, ledger.get(path.casefold(), []), index,
                             groups, counts, reasons, digest,
                             remote_items['items'].get(path.casefold()) if remote_items is not None
                             and path.casefold() not in remote_items['duplicates'] else None)
            if len(rows) < ROW_LIMIT:
                rows.append(row)
    if errors:
        reasons['directory_unreadable'] = len(errors)
    return {'directory': str(selected), 'root_id': root_id, 'location': location,
            'groups': groups, 'counts': dict(counts), 'reasons': dict(reasons), 'rows': rows,
            'truncated': counts['videos'] > len(rows), 'fingerprint': digest.hexdigest(),
            'complete': not errors, 'source': None if remote_items is None else remote_items['kind']}


def w_library_adoption_preview(contract, body):
    from .settings_file import active
    if not isinstance(body, dict) or not isinstance(body.get('directory'), str):
        raise UserValueError('api.libraryProcessing.directoryOutsideLibrary')
    with contract.read_connection() as connection:
        return preview(active(), connection, body['directory'], body.get('groups'), body.get('source'))


def _candidates(config, directory):
    """Collect local evidence before opening a write transaction."""
    _libraries, _root_id, info, selected, target = _directory_target(config, directory)
    candidates = []
    errors = []
    for directory_path, entries in _walk(target, onerror=lambda error: errors.append(str(error))):
        relative, index, duplicates = _directory_index(target, directory_path, entries)
        if duplicates:
            errors.append(str(directory_path))
        for video in sorted(index.videos, key=lambda item: item.name.casefold()):
            path = str(PureWindowsPath(selected, *relative, video.name))
            try:
                stat = video.stat()
            except OSError:
                errors.append(path)
                continue
            nfo, posters = index.for_video(video)
            payload = None
            if nfo:
                try:
                    payload, _raw = read_nfo(nfo)
                except (OSError, ValueError, ET.ParseError):
                    pass
            candidates.append((path, video.name, stat, payload, posters))
    if errors:
        raise UserValueError('api.libraryProcessing.directoryUnavailable')
    return info['location'], candidates


def _receipt(connection, batch_id, asset_id, path, kind, key, before, after):
    connection.execute(
        'INSERT INTO library_adoption_change(batch_id,asset_id,path,kind,key,before_json,after_json) '
        'VALUES(?,?,?,?,?,?,?)',
        (batch_id, asset_id, path, kind, key, json.dumps(before, ensure_ascii=False),
         json.dumps(after, ensure_ascii=False)))


def apply(config, database, directory, groups, fingerprint, source=None,
          *, cover_root=None, poster_root=None):
    """Adopt local videos atomically; every automatic field has a CAS rollback receipt."""
    if not isinstance(fingerprint, str) or len(fingerprint) != 64:
        raise UserValueError('api.libraryAdoption.stalePreview')
    _directory_target(config, directory)
    remote_items = None
    if source is not None:
        from .library_adoption_remote import fetch
        remote_items = fetch(source, directory)
    with database.read_connection() as connection:
        observed = preview(config, connection, directory, groups, source,
                           remote_items=remote_items)
        baseline = _existing(connection, observed['location'], observed['directory'])
    if not observed['complete'] or observed['fingerprint'] != fingerprint:
        raise UserValueError('api.libraryAdoption.stalePreview')
    location, candidates = _candidates(config, directory)
    with database.read_connection() as connection:
        if preview(config, connection, directory, groups, source,
                   remote_items=remote_items)['fingerprint'] != fingerprint:
            raise UserValueError('api.libraryAdoption.stalePreview')
    selected = observed['groups']
    if 'covers' in selected and (cover_root is None or poster_root is None):
        raise UserValueError('api.libraryAdoption.coversUnavailable')
    poster_hashes = {}
    if 'covers' in selected:
        from .local_poster import read_jpeg
        for path, _name, _stat, _payload, posters in candidates:
            if posters:
                try:
                    data, _size = read_jpeg(posters[0])
                    poster_hashes[path] = (str(posters[0]), hashlib.sha256(data).hexdigest())
                except (OSError, ValueError):
                    pass
    batch_id = uuid.uuid4().hex
    owner = 'auto:library-adoption-' + batch_id
    now, first_seen = _scan_stamps()
    counts = Counter(created=0, filled=0, conflicted=0, skipped=0)
    with database.write_transaction() as connection:
        # Recheck the ledger under the writer lock; disk traversal stays outside it.
        existing = _existing(connection, location, observed['directory'])
        if existing != baseline:
            raise UserValueError('api.libraryAdoption.stalePreview')
        connection.execute(
            'INSERT INTO library_adoption_batch(id,directory,groups_json,fingerprint,status) '
            "VALUES(?,?,?,?,'applying')",
            (batch_id, observed['directory'], json.dumps(selected), fingerprint))
        planned_targets = set()
        for path, name, stat, payload, _posters in candidates:
            matches = existing.get(path.casefold(), [])
            if len(matches) > 1 or (matches and (
                    matches[0]['medium'] != 'video' or matches[0]['disposal'])):
                counts['skipped'] += 1
                continue
            if not matches:
                mtime = time.strftime('%Y-%m-%d', time.localtime(stat.st_mtime))
                inserted = _upsert_records(connection, [(
                    location, path, name, 'video', stat.st_size, mtime, first_seen, now)], {}, {})
                if len(inserted) != 1:
                    raise RuntimeError('adoption insertion failed')
                asset_id = inserted[0]
                created = dict(connection.execute('SELECT * FROM asset WHERE id=?',
                                                  (asset_id,)).fetchone())
                _receipt(connection, batch_id, asset_id, path, 'asset', 'created', None,
                         created)
                counts['created'] += 1
            else:
                asset_id = matches[0]['id']
            remote = None if remote_items is None or path.casefold() in remote_items['duplicates'] else (
                remote_items['items'].get(path.casefold()))
            if 'metadata' in selected:
                from .library_adoption_remote import metadata
                sources = []
                if payload:
                    sources.append(payload)
                if remote:
                    sources.append(metadata(remote))
                for evidence in sources:
                    filename_code = release_code_from_filename(name)
                    row = connection.execute(
                        'SELECT id,code,catalog_title,original_title,studio,series,release_date,field_owners '
                        'FROM asset WHERE id=?', (asset_id,)).fetchone()
                    before = dict(row)
                    if evidence.get('id') and ((filename_code and not same_release_code(evidence['id'], filename_code))
                            or (before['code'] and not same_release_code(evidence['id'], before['code']))):
                        counts['conflicted'] += 1
                        continue
                    for field, column in FIELDS.items():
                        value = str(evidence.get(field) or '').strip()
                        if not value:
                            continue
                        if str(before[column] or '').strip():
                            if str(before[column]).casefold() != value.casefold():
                                counts['conflicted'] += 1
                            continue
                        old = {'value': before[column], 'owner': owner_of(before['field_owners'], column)}
                        write_owned_fields(connection, [asset_id], {column: value},
                                           owner, require_empty=True)
                        actual = connection.execute(
                            f'SELECT {column},field_owners FROM asset WHERE id=?', (asset_id,)).fetchone()
                        if actual[0] == value and owner_of(actual[1], column) == owner:
                            _receipt(connection, batch_id, asset_id, path, 'field', column, old,
                                     {'value': value, 'owner': owner})
                            counts['filled'] += 1
                        else:
                            counts['skipped'] += 1
            if remote:
                _import_remote_personal(connection, batch_id, asset_id, path, remote,
                                        selected, counts)
            if 'cast' in selected:
                _import_cast(connection, batch_id, asset_id, path, payload, remote, counts)
            if path in poster_hashes:
                from .western_artwork import artwork_key
                code = connection.execute('SELECT code FROM asset WHERE id=?',
                                          (asset_id,)).fetchone()[0]
                target = ((cover_root / (artwork_key(asset_id, code) + '.jpg')) if code else
                          (poster_root / f'{asset_id}_4.jpg'))
                if not target.is_file() and str(target) not in planned_targets:
                    origin, digest = poster_hashes[path]
                    _receipt(connection, batch_id, asset_id, path, 'cover', str(target),
                             {'source': origin}, {'target': str(target), 'sha256': digest,
                                                  'installed': False})
                    planned_targets.add(str(target))
                elif str(target) in planned_targets:
                    counts['cover_shared'] += 1
        connection.execute('UPDATE library_adoption_batch SET counts_json=? WHERE id=?',
                           (json.dumps(dict(counts)), batch_id))
    counts['covers'] = _install_covers(database, batch_id)
    return {'ok': True, 'batch_id': batch_id, 'counts': dict(counts)}


def _install_covers(database, batch_id):
    """Complete or resume the filesystem half of an import, creating files only."""
    from .local_poster import read_jpeg
    with database.read_connection() as connection:
        rows = connection.execute(
            "SELECT asset_id,path,key,before_json,after_json FROM library_adoption_change "
            "WHERE batch_id=? AND kind='cover'", (batch_id,)).fetchall()
    installed = 0
    for asset_id, path, key, before_raw, after_raw in rows:
        before, after = json.loads(before_raw), json.loads(after_raw)
        if after['installed']:
            installed += 1
            continue
        target = Path(key)
        try:
            data, _size = read_jpeg(Path(before['source']))
            if hashlib.sha256(data).hexdigest() != after['sha256']:
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            temporary = target.with_name('.' + target.name + '.' + batch_id + '.tmp')
            temporary.write_bytes(data)
            try:
                os.link(temporary, target)
            except FileExistsError:
                continue
            finally:
                temporary.unlink(missing_ok=True)
            with database.write_transaction() as connection:
                after['installed'] = True
                connection.execute(
                    "UPDATE library_adoption_change SET after_json=? WHERE batch_id=? AND asset_id=? "
                    "AND kind='cover' AND key=?",
                    (json.dumps(after), batch_id, asset_id, key))
            installed += 1
        except (OSError, ValueError):
            continue
    with database.write_transaction() as connection:
        pending = connection.execute(
            "SELECT count(*) FROM library_adoption_change WHERE batch_id=? AND kind='cover' "
            "AND json_extract(after_json,'$.installed')=0", (batch_id,)).fetchone()[0]
        previous = json.loads(connection.execute(
            'SELECT counts_json FROM library_adoption_batch WHERE id=?', (batch_id,)).fetchone()[0])
        previous['covers'] = installed
        connection.execute(
            "UPDATE library_adoption_batch SET status=?,counts_json=? "
            "WHERE id=? AND status IN ('applying','partial')",
            ('partial' if pending else 'applied', json.dumps(previous), batch_id))
    return installed


def _import_remote_personal(connection, batch_id, asset_id, path, item, groups, counts):
    from datetime import datetime
    from .web_activity import DEFAULT_PROFILE_ID
    data = item.get('UserData')
    if not isinstance(data, dict):
        return
    if 'playback' in groups:
        values = {}
        plays = data.get('PlayCount')
        if isinstance(plays, int) and plays > 0:
            values['play_count'] = plays
        percent = data.get('PlayedPercentage')
        if isinstance(percent, (int, float)) and 0 < percent <= 100:
            values['max_reached'] = percent / 100
        ticks = data.get('PlaybackPositionTicks')
        runtime = item.get('RunTimeTicks')
        if isinstance(ticks, int) and isinstance(runtime, int) and 0 < ticks <= runtime:
            values['leave_ratio'] = ticks / runtime
        date = data.get('LastPlayedDate')
        if isinstance(date, str) and date:
            try:
                values['last_played'] = datetime.fromisoformat(date.replace('Z', '+00:00')).timestamp()
            except ValueError:
                pass
        for column, value in values.items():
            row = connection.execute(f'SELECT {column} FROM asset WHERE id=?', (asset_id,)).fetchone()
            if row[0] not in (None, 0):
                counts['conflicted'] += 1
                continue
            connection.execute(f'UPDATE asset SET {column}=? WHERE id=?', (value, asset_id))
            _receipt(connection, batch_id, asset_id, path, 'playback', column, row[0], value)
            counts['playback'] += 1
    if 'ratings' in groups:
        rating = data.get('Rating')
        if isinstance(rating, (int, float)) and 0 < rating <= 10:
            value = int(round(rating * 10))
            before = connection.execute('SELECT rating FROM asset WHERE id=?', (asset_id,)).fetchone()[0]
            if before is None:
                connection.execute('UPDATE asset SET rating=? WHERE id=?', (value, asset_id))
                _receipt(connection, batch_id, asset_id, path, 'playback', 'rating', before, value)
                counts['ratings'] += 1
            elif before != value:
                counts['conflicted'] += 1
    if 'favorites' in groups and data.get('IsFavorite') is True:
        before = connection.execute('SELECT liked FROM asset_preference WHERE profile_id=? AND asset_id=?',
                                    (DEFAULT_PROFILE_ID, asset_id)).fetchone()
        if before is None:
            marker = 'adoption:' + batch_id
            connection.execute(
                "INSERT INTO asset_preference(profile_id,asset_id,liked,reason,source,updated_at) "
                "VALUES(?,?,1,'',?,strftime('%Y-%m-%dT%H:%M:%fZ','now'))",
                (DEFAULT_PROFILE_ID, asset_id, marker))
            _receipt(connection, batch_id, asset_id, path, 'preference', 'favorite', None, marker)
            counts['favorites'] += 1
        elif before[0] != 1:
            counts['conflicted'] += 1


def _import_cast(connection, batch_id, asset_id, path, nfo, remote, counts):
    from .catalog_vocabulary import PERFORMER_TAG_PREFIX
    from .entities import normalize_entity_name, resolve_entity, upsert_asset_entity
    names = []
    if nfo:
        names.extend(actor.get('japanese_name') for actor in nfo.get('actresses', [])
                     if isinstance(actor, dict))
    if remote:
        names.extend(person.get('Name') for person in remote.get('People', [])
                     if isinstance(person, dict) and person.get('Type') == 'Actor')
    source = 'library-adoption:' + batch_id
    for name in dict.fromkeys(value.strip() for value in names if isinstance(value, str) and value.strip()):
        existing = resolve_entity(connection, 'performer', name)
        if existing is None and connection.execute(
                "SELECT 1 FROM entity WHERE kind='performer' AND normalized_name=?",
                (normalize_entity_name(name),)).fetchone():
            counts['cast_conflict'] += 1
            continue
        if existing and connection.execute(
                "SELECT 1 FROM asset_entity WHERE asset_id=? AND entity_id=? AND role='performer'",
                (asset_id, existing['id'])).fetchone():
            continue
        entity_id = upsert_asset_entity(connection, kind='performer', name=name,
                                        asset_id=asset_id, role='performer', source=source,
                                        update_entity_metadata=False)
        if entity_id is None:
            counts['cast_conflict'] += 1
            continue
        canonical = connection.execute('SELECT canonical_name FROM entity WHERE id=?',
                                       (entity_id,)).fetchone()[0]
        tag = PERFORMER_TAG_PREFIX + canonical
        if not connection.execute('SELECT 1 FROM asset_tag WHERE asset_id=? AND tag=?',
                                  (asset_id, tag)).fetchone():
            connection.execute('INSERT INTO asset_tag(asset_id,tag,confidence,source) VALUES(?,?,1.0,?)',
                               (asset_id, tag, source))
            saved_tag = dict(connection.execute('SELECT * FROM asset_tag WHERE asset_id=? AND tag=?',
                                                (asset_id, tag)).fetchone())
            _receipt(connection, batch_id, asset_id, path, 'tag', tag, None, saved_tag)
        link = dict(connection.execute(
            "SELECT * FROM asset_entity WHERE asset_id=? AND entity_id=? AND role='performer' AND source=?",
            (asset_id, entity_id, source)).fetchone())
        _receipt(connection, batch_id, asset_id, path, 'cast', str(entity_id), None, link)
        if existing is None:
            entity = dict(connection.execute('SELECT * FROM entity WHERE id=?', (entity_id,)).fetchone())
            _receipt(connection, batch_id, asset_id, path, 'entity', str(entity_id), None, entity)
        counts['cast'] += 1


def rollback(database, batch_id):
    """Undo only values still owned by this batch; preserve subsequent edits."""
    if not isinstance(batch_id, str) or len(batch_id) != 32:
        raise UserValueError('api.libraryAdoption.batchInvalid')
    counts = Counter(reverted=0, retained=0)
    with database.write_transaction() as connection:
        batch = connection.execute(
            'SELECT status,rollback_counts_json FROM library_adoption_batch WHERE id=?',
            (batch_id,)).fetchone()
        if not batch:
            raise UserValueError('api.libraryAdoption.batchInvalid')
        if batch[0] == 'reverted':
            return {'ok': True, 'batch_id': batch_id,
                    'counts': json.loads(batch[1] or '{}')}
        changes = connection.execute(
            'SELECT asset_id,kind,key,before_json,after_json,superseded FROM library_adoption_change '
            "WHERE batch_id=? ORDER BY CASE kind WHEN 'cover' THEN 0 WHEN 'preference' THEN 1 "
            "WHEN 'playback' THEN 2 WHEN 'field' THEN 3 WHEN 'tag' THEN 4 "
            "WHEN 'cast' THEN 5 WHEN 'entity' THEN 6 ELSE 7 END,asset_id",
            (batch_id,)).fetchall()
        for asset_id, kind, key, before_raw, after_raw, superseded in changes:
            before, after = json.loads(before_raw), json.loads(after_raw)
            if kind == 'cover':
                target = Path(key)
                if after.get('installed') and target.is_file() and hashlib.sha256(
                        target.read_bytes()).hexdigest() == after['sha256']:
                    target.unlink()
                    counts['reverted'] += 1
                elif after.get('installed'):
                    counts['retained'] += 1
            elif kind == 'preference':
                from .web_activity import DEFAULT_PROFILE_ID
                current = connection.execute(
                    'SELECT liked,reason,source FROM asset_preference WHERE profile_id=? AND asset_id=?',
                    (DEFAULT_PROFILE_ID, asset_id)).fetchone()
                if current and tuple(current) == (1, '', after):
                    connection.execute('DELETE FROM asset_preference WHERE profile_id=? AND asset_id=?',
                                       (DEFAULT_PROFILE_ID, asset_id))
                    counts['reverted'] += 1
                else:
                    counts['retained'] += 1
            elif kind == 'playback':
                row = connection.execute(f'SELECT {key} FROM asset WHERE id=?', (asset_id,)).fetchone()
                if row and not superseded and row[0] == after:
                    connection.execute(f'UPDATE asset SET {key}=? WHERE id=?', (before, asset_id))
                    counts['reverted'] += 1
                else:
                    counts['retained'] += 1
            elif kind == 'field':
                row = connection.execute(
                    f'SELECT {key},field_owners FROM asset WHERE id=?', (asset_id,)).fetchone()
                if row and row[0] == after['value'] and owner_of(row[1], key) == after['owner']:
                    owners = json.loads(row[1] or '{}')
                    if before['owner']:
                        owners[key] = before['owner']
                    else:
                        owners.pop(key, None)
                    connection.execute(
                        f'UPDATE asset SET {key}=?,field_owners=?,mutation_revision=mutation_revision+1 '
                        'WHERE id=?', (before['value'], json.dumps(owners), asset_id))
                    counts['reverted'] += 1
                else:
                    counts['retained'] += 1
            elif kind == 'tag':
                current = connection.execute('SELECT * FROM asset_tag WHERE asset_id=? AND tag=?',
                                             (asset_id, key)).fetchone()
                if current and dict(current) == after:
                    connection.execute('DELETE FROM asset_tag WHERE asset_id=? AND tag=?',
                                       (asset_id, key))
                    counts['reverted'] += 1
                else:
                    counts['retained'] += 1
            elif kind == 'cast':
                entity_id = int(key)
                current = connection.execute(
                    "SELECT * FROM asset_entity WHERE asset_id=? AND entity_id=? AND role='performer' "
                    'AND source=?', (asset_id, entity_id, 'library-adoption:' + batch_id)).fetchone()
                if current and dict(current) == after:
                    connection.execute(
                        "DELETE FROM asset_entity WHERE asset_id=? AND entity_id=? AND role='performer' "
                        'AND source=?', (asset_id, entity_id, 'library-adoption:' + batch_id))
                    counts['reverted'] += 1
                else:
                    counts['retained'] += 1
            elif kind == 'entity':
                from .catalog_vocabulary import PERFORMER_TAG_PREFIX
                entity_id = int(key)
                current = connection.execute('SELECT * FROM entity WHERE id=?', (entity_id,)).fetchone()
                attached = any(connection.execute(
                    f'SELECT 1 FROM {table} WHERE {column}=? LIMIT 1', (entity_id,)).fetchone()
                    for table, column in (('asset_entity', 'entity_id'), ('entity_alias', 'entity_id'),
                                          ('entity_external_ref', 'entity_id'),
                                          ('entity_redirect', 'old_id'),
                                          ('entity_redirect', 'target_id')))
                attached = attached or bool(connection.execute(
                    'SELECT 1 FROM asset_tag WHERE tag=? LIMIT 1',
                    (PERFORMER_TAG_PREFIX + after['canonical_name'],)).fetchone())
                if current and dict(current) == after and not attached:
                    connection.execute('DELETE FROM entity WHERE id=?', (entity_id,))
                    counts['reverted'] += 1
                else:
                    counts['retained'] += 1
            elif kind == 'asset':
                from .personal_records import ASSET_REFERENCE_TABLES
                row = connection.execute('SELECT * FROM asset WHERE id=?', (asset_id,)).fetchone()
                if row is None:
                    continue
                actual = dict(row)
                actual.pop('mutation_revision', None)
                after.pop('mutation_revision', None)
                actual['field_owners'] = json.loads(actual.get('field_owners') or '{}')
                after['field_owners'] = json.loads(after.get('field_owners') or '{}')
                attached = any(connection.execute(
                    f'SELECT 1 FROM {table} WHERE asset_id=? LIMIT 1', (asset_id,)).fetchone()
                    for table in ASSET_REFERENCE_TABLES)
                attached = attached or any(connection.execute(
                    f'SELECT 1 FROM {table} WHERE {column}=? LIMIT 1', (asset_id,)).fetchone()
                    for table, column in (('playlist', 'current_asset_id'),
                                          ('playlist', 'source_seed_asset_id'),
                                          ('follow_item', 'asset_id')))
                if actual == after and not attached:
                    connection.execute('DELETE FROM asset WHERE id=?', (asset_id,))
                    counts['reverted'] += 1
                else:
                    counts['retained'] += 1
        connection.execute(
            "UPDATE library_adoption_batch SET status='reverted',"
            "reverted_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),rollback_counts_json=? WHERE id=?",
            (json.dumps(dict(counts)), batch_id))
    return {'ok': True, 'batch_id': batch_id, 'counts': dict(counts)}


def q_library_adoption(contract, _args):
    with contract.read_connection() as connection:
        batches = [dict(row) for row in connection.execute(
            'SELECT id,directory,groups_json,status,counts_json,rollback_counts_json,created_at,reverted_at '
            'FROM library_adoption_batch ORDER BY created_at DESC LIMIT 50')]
    return {'job': contract.library_adoption_job.snapshot(), 'batches': batches}


def w_library_adoption(contract, body):
    from .settings_file import active
    if not isinstance(body, dict):
        raise UserValueError('api.libraryAdoption.batchInvalid')
    action = body.get('action')
    if action == 'rollback':
        return rollback(contract.database, body.get('batch_id'))
    if action == 'resume':
        batch_id = body.get('batch_id')
        with contract.read_connection() as connection:
            row = connection.execute('SELECT status FROM library_adoption_batch WHERE id=?',
                                     (batch_id,)).fetchone()
        if not row or row[0] not in ('applying', 'partial'):
            raise UserValueError('api.libraryAdoption.batchInvalid')
        return contract.library_adoption_job.start_result(
            lambda: {'ok': True, 'batch_id': batch_id,
                     'counts': {'covers': _install_covers(contract.database, batch_id)}})
    if action == 'apply':
        directory = body.get('directory')
        if not isinstance(directory, str):
            raise UserValueError('api.libraryProcessing.directoryOutsideLibrary')
        groups = body.get('groups')
        fingerprint = body.get('fingerprint')
        # The transaction is all-or-nothing. An interrupted worker can be retried
        # with the same preview; a committed batch is returned in status.
        return contract.library_adoption_job.start_result(
            lambda: apply(active(), contract.database, directory, groups, fingerprint,
                          body.get('source'), cover_root=contract.cover_root,
                          poster_root=contract.poster_root))
    raise UserValueError('api.libraryAdoption.actionInvalid')
