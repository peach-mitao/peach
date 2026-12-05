"""Read-only Jellyfin/Emby item adapter for existing-library adoption."""
from __future__ import annotations

import json
from pathlib import PurePosixPath, PureWindowsPath
from urllib.parse import urlsplit

import httpx

from .user_messages import UserValueError

PAGE = 200
MAX_ITEMS = 20_000
MAX_PAGE_BYTES = 8 * 1024 * 1024


def _remote_path(value, root, directory):
    if not isinstance(value, str) or not value or '..' in value.replace('\\', '/').split('/'):
        return None
    path_type = PureWindowsPath if '\\' in root or ':' in root else PurePosixPath
    source = path_type(value)
    anchor = path_type(root)
    if not source.is_absolute() or not anchor.is_absolute():
        return None
    if not source.is_relative_to(anchor):
        return None
    tail = source.relative_to(anchor).parts
    return str(PureWindowsPath(directory, *tail))


def _source_options(source, directory):
    if not isinstance(source, dict) or source.get('kind') not in {'jellyfin', 'emby'}:
        raise UserValueError('api.libraryAdoption.sourceInvalid')
    kind, url, user, token, root = (source.get(key) for key in
                                     ('kind', 'url', 'user_id', 'token', 'remote_root'))
    if not all(isinstance(value, str) and value and len(value) <= 4096
               for value in (url, user, token, root)):
        raise UserValueError('api.libraryAdoption.sourceInvalid')
    try:
        parsed = urlsplit(url)
    except ValueError as error:
        raise UserValueError('api.libraryAdoption.sourceInvalid') from error
    if (parsed.scheme not in {'http', 'https'} or not parsed.hostname or parsed.username
            or parsed.password or parsed.query or parsed.fragment or any(ord(ch) < 32 for ch in url)
            or any(ord(ch) < 33 or ch in '"\\' for ch in token)
            or '/' in user or '\\' in user or '..' in root.replace('\\', '/').split('/')):
        raise UserValueError('api.libraryAdoption.sourceInvalid')
    if _remote_path(root, root, directory) is None:
        raise UserValueError('api.libraryAdoption.sourceInvalid')
    endpoint = '/Items' if kind == 'jellyfin' else f'/Users/{user}/Items'
    headers = ({'Authorization': f'MediaBrowser Client="Peach", Token="{token}"'}
               if kind == 'jellyfin' else {'X-Emby-Token': token})
    return kind, url, user, root, endpoint, headers


def _page(client, url, endpoint, params):
    with client.stream('GET', url.rstrip('/') + endpoint, params=params) as response:
        response.raise_for_status()
        chunks, size = [], 0
        for chunk in response.iter_bytes():
            size += len(chunk)
            if size > MAX_PAGE_BYTES:
                raise UserValueError('api.libraryAdoption.sourceInvalid')
            chunks.append(chunk)
    payload = json.loads(b''.join(chunks))
    if not isinstance(payload, dict) or not isinstance(payload.get('Items'), list):
        raise UserValueError('api.libraryAdoption.sourceInvalid')
    return payload


def _map_page(items, root, directory, mapped, duplicates):
    unmatched = 0
    for item in items:
        if not isinstance(item, dict):
            continue
        path = _remote_path(item.get('Path'), root, directory)
        if not path:
            unmatched += 1
            continue
        key = path.casefold()
        if key in mapped:
            duplicates.add(key)
        else:
            mapped[key] = item
    return unmatched


def fetch(source, directory, *, transport=None):
    """Fetch one bounded, user-scoped snapshot. Credentials never enter the result."""
    kind, url, user, root, endpoint, headers = _source_options(source, directory)
    mapped, unmatched, duplicates = {}, 0, set()
    try:
        with httpx.Client(trust_env=False, follow_redirects=False, timeout=15,
                          headers=headers, transport=transport) as client:
            for start in range(0, MAX_ITEMS, PAGE):
                params = {'UserId': user, 'Recursive': 'true', 'IncludeItemTypes': 'Movie,Episode,Video',
                          'EnableUserData': 'true', 'StartIndex': start, 'Limit': PAGE}
                payload = _page(client, url, endpoint, params)
                items = payload['Items']
                unmatched += _map_page(items, root, directory, mapped, duplicates)
                total = payload.get('TotalRecordCount')
                if total is not None and (not isinstance(total, int) or total > MAX_ITEMS):
                    raise UserValueError('api.libraryAdoption.sourceTooLarge')
                if len(items) < PAGE or (total is not None and start + len(items) >= total):
                    if total is not None and start + len(items) < total:
                        raise UserValueError('api.libraryAdoption.sourceInvalid')
                    break
            else:
                raise UserValueError('api.libraryAdoption.sourceTooLarge')
    except UserValueError:
        raise
    except (httpx.HTTPError, ValueError) as error:
        raise UserValueError('api.libraryAdoption.sourceUnavailable') from error
    return {'kind': kind, 'items': mapped, 'unmatched': unmatched,
            'duplicates': duplicates, 'root': root, 'url': url.rstrip('/')}


def metadata(item):
    if not item:
        return {}
    studios = item.get('Studios') or []
    studio = next((value.get('Name') for value in studios
                   if isinstance(value, dict) and isinstance(value.get('Name'), str)), '')
    date = item.get('PremiereDate') or ''
    return {'title': item.get('Name') or '', 'original_title': item.get('OriginalTitle') or '',
            'maker': studio, 'series': item.get('SeriesName') or '',
            'release_date': date[:10] if isinstance(date, str) else ''}
