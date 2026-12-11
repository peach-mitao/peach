"""从文件与目录名生成只读归类建议；确认仍走名册的版本化归类计划。"""
from __future__ import annotations

import json
import re
import unicodedata
from collections import defaultdict
from pathlib import PureWindowsPath

from .entities import normalize_entity_name
from .content_words import CLASSIFICATION_ROLE_NAMES as ROLE_NAMES
from .item_edit import performer_removed
from .resource_identification import performer_guess

_ROLE = re.compile(r'(?:^|[\[【(（;；])\s*(' + '|'.join(ROLE_NAMES) +
                   r')\s*[:：=]\s*([^\]】)）;；]+)', re.I)
_PARTS = re.compile(r'[\[\]【】()（）._—–\-;；:：=,，/\\]+')


def _normal(value: str) -> str:
    return normalize_entity_name(unicodedata.normalize('NFKC', value).strip())


def _identities(connection):
    """名字与别名都指回规范实体；同名多身份作为多个建议供人选择。"""
    index = defaultdict(dict)
    for entity_id, kind, name, alias in connection.execute(
        "SELECT e.id,e.kind,e.canonical_name,e.canonical_name FROM entity e "
        "WHERE e.kind IN ('performer','studio') UNION ALL "
        "SELECT e.id,e.kind,e.canonical_name,a.alias FROM entity_alias a "
        "JOIN entity e ON e.id=a.entity_id WHERE e.kind IN ('performer','studio')"):
        if len(_normal(alias)) >= 2:
            index[_normal(alias)][entity_id] = {'id': entity_id, 'kind': kind, 'name': name}
    return index


def _evidence(row: dict, roots):
    path = PureWindowsPath(row['path'])
    containing = [PureWindowsPath(root) for root in roots if path.is_relative_to(PureWindowsPath(root))]
    if not containing:
        return []
    root = max(containing, key=lambda value: len(value.parts))
    directories = path.parent.relative_to(root).parts
    evidence = [('filename', PureWindowsPath(row['name'] or path.name).stem, '')]
    for index, value in enumerate(directories):
        parent = directories[index - 1].casefold() if index else ''
        evidence.append(('directory', value, ROLE_NAMES.get(parent, '')))
    return evidence


def _matches(value: str, kind: str, identities):
    """仅匹配完整名字段；不把短名字作为另一个名字或单词的子串。"""
    segments = [value, *_PARTS.split(value)]
    for segment in segments:
        for entity in identities.get(_normal(segment), {}).values():
            if not kind or entity['kind'] == kind:
                yield entity, segment, False
    for match in _ROLE.finditer(value):
        role = ROLE_NAMES[match[1].casefold()]
        for name in re.split(r'[、,&＆，]+', match[2]):
            name = name.strip()
            if not 1 < len(name) <= 200:
                continue
            targets = [entity for entity in identities.get(_normal(name), {}).values() if entity['kind'] == role]
            for target in targets or [{'id': None, 'kind': role, 'name': name}]:
                yield target, match[0].strip('[【(（;；'), False
    if kind and 1 < len(value.strip()) <= 200:
        targets = [entity for entity in identities.get(_normal(value), {}).values() if entity['kind'] == kind]
        if not targets:
            yield {'id': None, 'kind': kind, 'name': value.strip()}, value, False


def collect(connection, rows: list[dict], roots: dict) -> list[dict]:
    """不写档案、不建关系；保存每一条建议实际命中的证据。"""
    identities = _identities(connection)
    linked = {(asset_id, entity_id) for asset_id, entity_id in connection.execute(
        "SELECT ae.asset_id,ae.entity_id FROM asset_entity ae JOIN entity e ON e.id=ae.entity_id "
        "WHERE e.kind IN ('performer','studio') AND ae.asset_id IN (SELECT value FROM json_each(?))",
        (json.dumps([row['id'] for row in rows]),))}
    groups = {}
    for row in rows:
        for source, value, kind in _evidence(row, roots.get(row['location'], ())):
            matches = list(_matches(value, kind, identities))
            if source == 'filename' and not matches and (name := performer_guess(value + '.mp4')) and not name.isdecimal():
                matches.append(({'id': None, 'kind': 'performer', 'name': name}, name, True))
            for target, matched, tentative in matches:
                if (row['id'], target['id']) in linked:
                    continue
                if target['kind'] == 'performer' and target['id'] is not None and performer_removed(
                        connection, row['id'], target['id']):
                    continue
                key = (target['kind'], target['id'], _normal(target['name']))
                group = groups.setdefault(key, {**target, 'assets': {}, 'tentative': tentative})
                item = group['assets'].setdefault(row['id'], {'id': row['id'], 'name': row['name'], 'evidence': []})
                evidence = {'source': source, 'value': matched}
                if evidence not in item['evidence']:
                    item['evidence'].append(evidence)
    return [{**group, 'assets': list(group['assets'].values())}
            for _, group in sorted(groups.items(), key=lambda pair: (pair[0][0], pair[0][2], pair[0][1] or 0))]
