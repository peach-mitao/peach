"""Durable follow-up for videos discovered by the local watcher."""
from __future__ import annotations

import json
import time
from pathlib import Path

from . import interface_text, organize, settings_file
from .followups import Followup, FollowupType, register
from .library_processing import COLLECT_STAGE, process_library
from .task_runs import item_progress
from .task_stages import stage_progress
from .user_messages import UserRuntimeError
from .web_organize import _run_write
from .web_settings import organize_templates

TASK_KEY = 'auto-import'


def dispatch(contract):
    """Freeze pending work into batches with the same settings, atomically with enqueue."""
    with contract.database.read_connection() as connection:
        if not connection.execute('SELECT 1 FROM auto_import_work WHERE run_id IS NULL LIMIT 1').fetchone():
            return
    parent = contract.task_runs.start(TASK_KEY, trigger='scheduled', mutex_key=f'{TASK_KEY}:dispatch',
                                     conflict='skip', **item_progress(TASK_KEY))
    if parent is None:
        return
    try:
        with contract.database.read_connection() as connection:
            rows = connection.execute(
                'SELECT asset_id,collect,organize FROM auto_import_work '
                'WHERE run_id IS NULL ORDER BY asset_id LIMIT 100').fetchall()
        if not rows:
            contract.task_runs.finish(parent.id, 'succeeded', summary={'followups': 0})
            return
        flags = tuple(rows[0][1:])
        ids = [row[0] for row in rows if tuple(row[1:]) == flags]
        key = f'{TASK_KEY}:{parent.id}'
        def attach(connection, run_id):
            changed = connection.execute(
                'UPDATE auto_import_work SET run_id=? WHERE run_id IS NULL '
                'AND asset_id IN (SELECT value FROM json_each(?))', (run_id, json.dumps(ids))).rowcount
            if changed != len(ids):
                raise RuntimeError('automatic import batch changed during dispatch')
        result = contract.task_runs.enqueue_followups(
            parent.id, [Followup.item(key, TASK_KEY, str(len(ids))).as_row()], on_queued=attach)
        contract.task_runs.finish(parent.id, 'succeeded', summary={'followups': len(result['queued'])})
        if result['queued']:
            contract.followups.wake()
    except Exception:
        contract.task_runs.finish(parent.id, 'failed')
        raise


def _collect(contract, asset_ids, handle):
    config = settings_file.active()
    if not config.configured or Path(contract.db_path).resolve() != (config.directory('database') / 'ledger.db').resolve():
        raise UserRuntimeError('errors.downloadPostprocess.configMismatchCollect')
    state_file = config.directory('state') / 'auto-import' / f'{handle.run_id}.json'
    result = process_library(config, contract.db_path, contract.candidate_root, contract.cover_root,
                             asset_ids=asset_ids, protected_ids=asset_ids, stage=COLLECT_STAGE,
                             database=contract.database, state_file=state_file,
                             report=lambda state: handle.progress(
                                 current=int(state.get('checked') or 0), total=int(state.get('total') or 0),
                                 **(stage_progress(state) if state.get('stage') else item_progress(TASK_KEY))))
    if result.get('status') != 'complete':
        raise UserRuntimeError('errors.autoImport.collectFailed')
    return result


def _organize(contract, asset_ids, handle):
    templates = organize_templates(contract).get('local', {})
    file_template, dir_template = templates.get('file', ''), templates.get('dir', '')
    if not file_template and not dir_template:
        raise UserRuntimeError('errors.autoImport.templateMissing')

    stamp = handle.saved.get('organize_stamp')
    if not stamp:
        stamp = f'{time.strftime("%Y%m%d-%H%M%S")}-auto-{handle.run_id}'
        handle.checkpoint(organize_stamp=stamp)

    def work(connection):
        plan = organize.automatic_plan(connection, location='local', asset_ids=asset_ids,
                                       file_template=file_template, dir_template=dir_template)
        if plan['blocked']:
            reasons = [{'code': plan['reason_codes'][reason]} for reason in plan['reasons']]
            raise UserRuntimeError('errors.downloadPostprocess.organizeIncomplete', {'reasons': reasons})
        # Check the actual filesystem too: unmanaged target files are absent from the ledger.
        for row in plan['rows']:
            if row.get('action') not in {'move', 'rename'}:
                continue
            if any(len(component.encode('utf-8')) > 255
                   for component in row['target_path'].replace('\\', '/').split('/')):
                raise UserRuntimeError('errors.autoImport.organizeFailed')
            try:
                organize.media_io.file_stat(organize._media_path(row['target_path']))
            except (FileNotFoundError, NotADirectoryError):
                continue
            raise UserRuntimeError('errors.autoImport.organizeFailed')
        return organize.apply_plan(connection, plan['rows'], generated_root=contract.candidate_root,
                                   stamp=stamp, stop_on_failure=True)

    result = _run_write(contract, f'auto-{handle.run_id}', work)
    if result.get('failed'):
        raise UserRuntimeError('errors.autoImport.organizeFailed')
    return result


def run(contract, key, handle):
    prefix, separator, value = str(key).partition(':')
    if prefix != TASK_KEY or not separator or not value.isdecimal() or int(value) <= 0:
        raise ValueError('invalid automatic import key')
    with contract.database.read_connection() as connection:
        rows = connection.execute(
            'SELECT w.asset_id,w.collect,w.organize,a.location,a.medium,a.disposal '
            'FROM auto_import_work w LEFT JOIN asset a ON a.id=w.asset_id '
            'WHERE w.run_id=? ORDER BY w.asset_id', (handle.run_id,)).fetchall()
    if not rows:
        return {'skipped': True}
    if any(tuple(row[3:]) != ('local', 'video', None) for row in rows):
        raise UserRuntimeError('errors.autoImport.organizeFailed')
    ids = [row[0] for row in rows]
    if rows[0][1] and not handle.saved.get('collected'):
        _collect(contract, ids, handle)
        handle.checkpoint(collected=True)
    result = _organize(contract, ids, handle) if rows[0][2] else {}
    with contract.database.write_transaction(notify=False) as connection:
        connection.execute('DELETE FROM auto_import_work WHERE run_id=?', (handle.run_id,))
    contract.cache_bust()
    return {'assets': len(ids), 'moved': result.get('moved', 0), 'batch': result.get('batch')}


TYPE = register(FollowupType(task_key=TASK_KEY, label=interface_text.text(f'server:task.{TASK_KEY}'),
                             writes_ledger=True, run=run))
