"""Existing-library dry run must stay read-only and expose conflicts."""
import sqlite3
import tempfile
import unittest
from contextlib import closing
from dataclasses import replace
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from peach.library_adoption import preview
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


if __name__ == '__main__':
    unittest.main()
