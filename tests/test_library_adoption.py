"""Existing-library dry run must stay read-only and expose conflicts."""
import sqlite3
import tempfile
import unittest
import io
import httpx
from contextlib import closing
from dataclasses import replace
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
from PIL import Image

from peach.library_adoption import apply, preview, rollback
from peach.library_adoption_remote import fetch
from peach.repository import LedgerDatabase
from peach.settings_file import PeachConfig
from peach.web_router import POST_HANDLERS, READ_ONLY_POST_ROUTES, dispatch_api_post
from support.ledger import fresh_ledger


class LibraryAdoptionPreviewTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        self.media = self.root / 'media'
        self.media.mkdir()
        self.db = fresh_ledger(self.root)
        self.config = replace(PeachConfig(self.root, self.root / 'config.toml'),
                              locations={'local': (r'R:\Library',)},
                              mounts={'local': (str(self.media),)})

    def run_preview(self, directory=r'R:\Library', groups=None):
        with closing(sqlite3.connect(self.db)) as connection:
            connection.row_factory = sqlite3.Row
            return preview(self.config, connection, directory, groups)

    def test_registered_and_new_videos_report_local_evidence_without_writes(self):
        for name in ('ABC-123-CD1.mp4', 'ABC-123-CD2.mp4', 'NEW-456.mp4'):
            (self.media / name).write_bytes(b'video')
        (self.media / 'ABC-123.nfo').write_text('<movie><num>ABC-123</num><title>新标题</title></movie>')
        (self.media / 'ABC-123.jpg').write_bytes(b'poster')
        with closing(sqlite3.connect(self.db)) as connection, connection:
            connection.execute("INSERT INTO asset(location,path,name,medium,catalog_title) VALUES(?,?,?,?,?)",
                               ('local', r'R:\Library\ABC-123-CD1.mp4', 'ABC-123-CD1.mp4', 'video', '旧标题'))
        before = self.db.read_bytes()
        result = self.run_preview()
        self.assertEqual(result['counts']['videos'], 3)
        self.assertEqual(result['counts']['registered'], 1)
        self.assertEqual(result['counts']['unregistered'], 2)
        self.assertEqual(result['counts']['nfo_usable'], 2)
        self.assertEqual(result['counts']['with_poster'], 2)
        self.assertEqual(result['counts']['metadata_conflict'], 1)
        self.assertEqual(result['reasons']['no_nfo'], 1)
        self.assertEqual(result['reasons']['no_poster'], 1)
        self.assertEqual(self.db.read_bytes(), before)
        self.assertTrue(result['complete'])
        self.assertEqual(result['fingerprint'], self.run_preview()['fingerprint'])
        (self.media / 'ABC-123.nfo').write_text('<movie><num>ABC-123</num><title>改后标题</title></movie>')
        self.assertNotEqual(result['fingerprint'], self.run_preview()['fingerprint'])

    def test_case_only_duplicate_and_mismatched_nfo_are_conflicts(self):
        (self.media / 'ABC-123.mp4').write_bytes(b'video')
        (self.media / 'ABC-123.nfo').write_text('<movie><num>DEF-456</num></movie>')
        with closing(sqlite3.connect(self.db)) as connection, connection:
            for name in ('ABC-123.mp4', 'abc-123.mp4'):
                connection.execute("INSERT INTO asset(location,path,name,medium) VALUES(?,?,?,'video')",
                                   ('local', 'R:\\Library\\' + name, name))
        result = self.run_preview()
        self.assertEqual(result['counts']['path_conflict'], 1)
        self.assertEqual(result['reasons']['nfo_code_conflict'], 1)
        self.assertEqual(result['rows'][0]['fields']['fill'], [])

    def test_only_registered_roots_and_descendants_are_allowed(self):
        (self.root / 'sibling').mkdir()
        for directory in (r'R:\LibraryOther', r'R:\Library\..\sibling'):
            with self.subTest(directory=directory), self.assertRaises(ValueError):
                self.run_preview(directory)

    def test_case_only_disk_names_block_apply(self):
        (self.media / 'Film.mp4').write_bytes(b'a')
        (self.media / 'film.mp4').write_bytes(b'b')
        if (self.media / 'Film.mp4').samefile(self.media / 'film.mp4'):
            self.skipTest('this filesystem cannot store distinct case-only names')
        plan = self.run_preview(groups=['metadata'])
        self.assertFalse(plan['complete'])
        self.assertEqual(plan['reasons']['case_only_duplicates'], 1)
        with self.assertRaises(ValueError):
            apply(self.config, LedgerDatabase(self.db), r'R:\Library', ['metadata'],
                  plan['fingerprint'])

    def test_route_is_available_on_read_only_replica(self):
        self.assertIn('/api/library-adoption/preview', POST_HANDLERS)
        self.assertIn('/api/library-adoption/preview', READ_ONLY_POST_ROUTES)
        def read_connection():
            connection = sqlite3.connect(self.db)
            connection.row_factory = sqlite3.Row
            return closing(connection)
        contract = SimpleNamespace(read_connection=read_connection)
        with patch('peach.settings_file.active', return_value=self.config):
            result = dispatch_api_post(contract, '/api/library-adoption/preview',
                                       {'directory': r'R:\Library'})
        self.assertEqual(result['counts']['videos'], 0)

    def test_group_selection_limits_evidence_and_rejects_unknown_groups(self):
        (self.media / 'ABC-123.mp4').write_bytes(b'video')
        (self.media / 'ABC-123.nfo').write_text('<movie><title>标题</title></movie>')
        result = self.run_preview(groups=['covers'])
        self.assertEqual(result['groups'], ['covers'])
        self.assertNotIn('no_nfo', result['reasons'])
        self.assertEqual(result['reasons']['no_poster'], 1)
        for groups in ([], ['playback'], 'metadata'):
            with self.subTest(groups=groups), self.assertRaises(ValueError):
                self.run_preview(groups=groups)

    def test_apply_then_rollback_only_own_fields_and_new_rows(self):
        (self.media / 'ABC-123.mp4').write_bytes(b'video')
        (self.media / 'NEW-456.mp4').write_bytes(b'video')
        (self.media / 'ABC-123.nfo').write_text('<movie><title>New title</title></movie>')
        with closing(sqlite3.connect(self.db)) as connection, connection:
            connection.execute('INSERT INTO asset(location,path,name,medium) VALUES(?,?,?,?)',
                               ('local', r'R:\Library\ABC-123.mp4', 'ABC-123.mp4', 'video'))
        plan = self.run_preview(groups=['metadata'])
        database = LedgerDatabase(self.db)
        result = apply(self.config, database, r'R:\Library', ['metadata'], plan['fingerprint'])
        self.assertEqual(result['counts']['created'], 1)
        self.assertEqual(result['counts']['filled'], 1)
        with database.read_connection() as connection:
            saved = connection.execute("SELECT catalog_title,field_owners FROM asset WHERE name='ABC-123.mp4'").fetchone()
            self.assertEqual(saved['catalog_title'], 'New title')
            self.assertIn('auto:library-adoption', saved['field_owners'])
        undone = rollback(database, result['batch_id'])
        self.assertEqual(undone['counts']['reverted'], 2)
        with database.read_connection() as connection:
            self.assertIsNone(connection.execute(
                "SELECT catalog_title FROM asset WHERE name='ABC-123.mp4'").fetchone()[0])
            self.assertIsNone(connection.execute(
                "SELECT id FROM asset WHERE name='NEW-456.mp4'").fetchone())

    def test_rollback_preserves_later_user_change_and_stale_plan_is_rejected(self):
        (self.media / 'ABC-123.mp4').write_bytes(b'video')
        (self.media / 'ABC-123.nfo').write_text('<movie><title>Imported</title></movie>')
        plan = self.run_preview(groups=['metadata'])
        database = LedgerDatabase(self.db)
        (self.media / 'ABC-123.nfo').write_text('<movie><title>Changed</title></movie>')
        with self.assertRaises(ValueError):
            apply(self.config, database, r'R:\Library', ['metadata'], plan['fingerprint'])
        result = apply(self.config, database, r'R:\Library', ['metadata'],
                       self.run_preview(groups=['metadata'])['fingerprint'])
        with database.write_transaction() as connection:
            from peach.field_owners import write_owned_fields
            asset_id = connection.execute('SELECT id FROM asset').fetchone()[0]
            write_owned_fields(connection, [asset_id], {'catalog_title': 'My title'}, 'user:manual')
        undone = rollback(database, result['batch_id'])
        self.assertGreaterEqual(undone['counts']['retained'], 1)
        with database.read_connection() as connection:
            self.assertEqual(connection.execute('SELECT catalog_title FROM asset').fetchone()[0], 'My title')

    def test_local_cover_and_cast_are_imported_then_reverted(self):
        (self.media / 'ABC-123.mp4').write_bytes(b'video')
        (self.media / 'ABC-123.nfo').write_text(
            '<movie><num>ABC-123</num><actor><name>Alice</name></actor></movie>')
        picture = io.BytesIO()
        Image.new('RGB', (32, 48), '#456789').save(picture, 'JPEG')
        (self.media / 'ABC-123.jpg').write_bytes(picture.getvalue())
        database = LedgerDatabase(self.db)
        plan = self.run_preview(groups=['metadata', 'covers', 'cast'])
        self.assertEqual(plan['counts']['cast_planned'], 1)
        result = apply(self.config, database, r'R:\Library', ['metadata', 'covers', 'cast'],
                       plan['fingerprint'], cover_root=self.root / 'covers',
                       poster_root=self.root / 'posters')
        self.assertEqual(result['counts']['covers'], 1)
        self.assertEqual(result['counts']['cast'], 1)
        self.assertTrue((self.root / 'covers' / 'ABC-123.jpg').is_file())
        with database.read_connection() as connection:
            self.assertEqual(connection.execute('SELECT count(*) FROM asset_entity').fetchone()[0], 1)
        undone = rollback(database, result['batch_id'])
        self.assertEqual(undone['counts']['retained'], 0)
        self.assertFalse((self.root / 'covers' / 'ABC-123.jpg').exists())
        with database.read_connection() as connection:
            self.assertEqual(connection.execute('SELECT count(*) FROM asset').fetchone()[0], 0)
            self.assertEqual(connection.execute('SELECT count(*) FROM entity').fetchone()[0], 0)

    def test_cast_only_preview_expires_when_nfo_changes(self):
        (self.media / 'SAMPLE-001.mp4').write_bytes(b'video')
        nfo = self.media / 'SAMPLE-001.nfo'
        nfo.write_text('<movie><actor><name>Alice</name></actor></movie>')
        plan = self.run_preview(groups=['cast'])
        self.assertEqual(plan['counts']['cast_planned'], 1)
        nfo.write_text('<movie><actor><name>Bob</name></actor></movie>')
        with self.assertRaises(ValueError):
            apply(self.config, LedgerDatabase(self.db), r'R:\Library', ['cast'],
                  plan['fingerprint'])

    def test_rollback_keeps_personal_value_reasserted_after_import(self):
        (self.media / 'film.mp4').write_bytes(b'video')
        source = {'kind': 'emby', 'url': 'http://localhost:8096', 'user_id': 'abc',
                  'token': 'secret', 'remote_root': '/videos'}
        remote = {'kind': 'emby', 'url': source['url'], 'root': '/videos', 'unmatched': 0,
                  'duplicates': set(), 'items': {r'r:\library\film.mp4': {
                      'Path': '/videos/film.mp4', 'UserData': {'Rating': 8}}}}
        with patch('peach.library_adoption_remote.fetch', return_value=remote):
            with closing(sqlite3.connect(self.db)) as connection:
                connection.row_factory = sqlite3.Row
                plan = preview(self.config, connection, r'R:\Library', ['ratings'], source)
            database = LedgerDatabase(self.db)
            result = apply(self.config, database, r'R:\Library', ['ratings'], plan['fingerprint'], source)
        with database.write_transaction() as connection:
            connection.execute('UPDATE asset SET rating=80 WHERE name=?', ('film.mp4',))
        undone = rollback(database, result['batch_id'])
        self.assertGreaterEqual(undone['counts']['retained'], 1)
        with database.read_connection() as connection:
            self.assertEqual(connection.execute('SELECT rating FROM asset').fetchone()[0], 80)

    def test_remote_items_map_paths_and_personal_data_with_cas_rollback(self):
        (self.media / 'film.mp4').write_bytes(b'video')
        source = {'kind': 'jellyfin', 'url': 'http://127.0.0.1:8096', 'user_id': 'abc',
                  'token': 'secret', 'remote_root': '/remote/videos'}
        item = {'Path': '/remote/videos/film.mp4', 'Name': 'Remote title',
                'UserData': {'PlayCount': 2, 'PlayedPercentage': 50,
                             'IsFavorite': True, 'Rating': 8}}
        def response(request):
            self.assertEqual(request.headers['authorization'], 'MediaBrowser Client="Peach", Token="secret"')
            self.assertEqual(request.url.path, '/Items')
            return httpx.Response(200, json={'Items': [item], 'TotalRecordCount': 1})
        found = fetch(source, r'R:\Library', transport=httpx.MockTransport(response))
        self.assertIn(r'r:\library\film.mp4', found['items'])
        with patch('peach.library_adoption_remote.fetch', return_value=found):
            with closing(sqlite3.connect(self.db)) as connection:
                connection.row_factory = sqlite3.Row
                plan = preview(self.config, connection, r'R:\Library',
                               ['metadata', 'playback', 'favorites', 'ratings'], source)
            self.assertEqual(plan['counts']['playback_planned'], 2)
            self.assertEqual(plan['counts']['favorites_planned'], 1)
            self.assertEqual(plan['counts']['ratings_planned'], 1)
            database = LedgerDatabase(self.db)
            result = apply(self.config, database, r'R:\Library',
                           ['metadata', 'playback', 'favorites', 'ratings'],
                           plan['fingerprint'], source)
        self.assertEqual(result['counts']['favorites'], 1)
        self.assertEqual(result['counts']['ratings'], 1)
        with database.read_connection() as connection:
            row = connection.execute('SELECT catalog_title,play_count,max_reached,rating FROM asset').fetchone()
            self.assertEqual(tuple(row), ('Remote title', 2, 0.5, 80))
        undone = rollback(database, result['batch_id'])
        self.assertEqual(undone['counts']['retained'], 0)

    def test_emby_transport_and_path_boundary(self):
        source = {'kind': 'emby', 'url': 'http://127.0.0.1:8096', 'user_id': 'example-user',
                  'token': 'secret', 'remote_root': '/videos'}
        def response(request):
            self.assertEqual(request.url.path, f"/Users/{source['user_id']}/Items")
            self.assertEqual(request.headers['x-emby-token'], 'secret')
            return httpx.Response(200, json={'Items': [
                {'Path': '/videos/one.mp4'}, {'Path': '/videos/../private.mp4'},
                {'Path': '/videos-other/two.mp4'}], 'TotalRecordCount': 3})
        found = fetch(source, r'R:\Library', transport=httpx.MockTransport(response))
        self.assertEqual(set(found['items']), {r'r:\library\one.mp4'})
        self.assertEqual(found['unmatched'], 2)


if __name__ == '__main__':
    unittest.main()
