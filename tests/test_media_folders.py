"""原目录的来源边界、目录规则预览、撤回与扫描继承。"""
import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from peach import folder_rules, interface_text, media_folders, scan, web_folders
from peach.entities import upsert_asset_entity
from peach.field_owners import write_owned_fields
from peach.migrations import upgrade
from peach.settings_file import PeachConfig
from peach.web_catalog import q_items
from peach.web_state import WebContract

ROOT = Path(__file__).resolve().parents[1]


class MediaFolderTests(unittest.TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name).resolve()
        self.path = self.root / 'ledger.db'
        upgrade(self.path, ROOT / 'migrations')
        self.contract = WebContract(self.path, candidate_root=self.root / 'generated',
                                    follow_state_root=self.root / 'state', snapshot_root=self.root / 'snapshots')
        self.config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                                  directories={'database': '.'},
                                  locations={'local': ('R:\\Media',), '115': ('A:\\收藏',)})
        self.enterContext(patch('peach.web_folders.settings_file.active', return_value=self.config))
        self.rows = [('local', 'R:\\Media\\精选\\作者甲\\a.mp4'),
                     ('local', 'R:\\Media\\精选\\作者甲\\视频\\b.mp4'),
                     ('local', 'R:\\Media\\精选\\作者甲2\\c.mp4'),
                     ('115', 'A:\\收藏\\精选\\d.mp4')]
        with self.contract.write_transaction() as connection:
            connection.executemany("INSERT INTO asset(location,path,name,medium) VALUES(?,?,?,'video')",
                                   [(loc, path, path.rsplit('\\', 1)[1]) for loc, path in self.rows])

    def key(self, path='R:\\Media\\精选\\作者甲', location='local'):
        return media_folders.folder_id(location, path)

    def read(self, **args):
        return web_folders.q_folders(self.contract, args)

    def rule(self, **extra):
        return {'folder': self.key(), 'purpose': 'creator', 'name': '作者甲',
                'recursive': True, 'future': False, **extra}

    def save(self, **extra):
        body = self.rule(**extra)
        preview = web_folders.w_folder_preview(self.contract, body)
        revision = self.read()['rules_revision']
        result = web_folders.w_folder_rule(self.contract, {**body, 'action': 'save',
                     'plan_version': preview['plan_version'], 'expected_revision': revision})
        return result

    def test_tree_keeps_personal_names_and_separate_source_roots(self):
        result = self.read(folder=self.key())
        self.assertEqual([row['name'] for row in result['ancestors']], ['Media', '精选', '作者甲'])
        self.assertEqual([row['name'] for row in result['children']], ['视频'])
        self.assertEqual(result['selected']['videos'], 2)
        self.assertEqual(len(result['roots']), 2)
        self.assertEqual(len(self.read(loc='115')['roots']), 1)
        self.assertEqual(self.read(library='不存在')['roots'], [])

    def test_counts_follow_the_parent_directory_whatever_the_path_spelling(self):
        """同一目录的不同写法计到同一个节点；以分隔符结尾的路径计到上一层，不跟同前缀的文件走。"""
        spellings = ['R:/Media/精选/作者甲/e.mp4', 'R:\\Media\\精选\\\\作者甲\\f.mp4',
                     'r:\\media\\精选\\作者甲\\g.mp4', 'R:\\Media\\精选\\作者甲\\']
        with self.contract.write_transaction() as connection:
            connection.executemany("INSERT INTO asset(location,path,name,medium) VALUES('local',?,'x','video')",
                                   [(path,) for path in spellings])
        with self.contract.read_connection() as connection:
            index = media_folders.directory_index(connection, self.config)
        self.assertEqual(index[self.key()]['files'], 5)
        self.assertEqual(index[self.key('R:\\Media\\精选')]['files'], 7)

    def test_path_scope_is_case_insensitive_and_observes_component_boundary(self):
        with self.contract.read_connection() as connection:
            clause, args = media_folders.path_predicate('local', 'r:\\media\\精选\\作者甲')
            self.assertEqual([row[0] for row in connection.execute('SELECT id FROM asset a WHERE ' + clause, args)], [1, 2])
            clause, args = media_folders.path_predicate('local', 'R:\\Media\\精选\\作者甲', False)
            self.assertEqual([row[0] for row in connection.execute('SELECT id FROM asset a WHERE ' + clause, args)], [1])
        self.assertEqual(sorted(row['id'] for row in q_items(self.contract, {'folder': self.key()})['items']), [1, 2])
        self.assertEqual(q_items(self.contract, {'folder': 'missing'})['total'], 0)

    def test_sql_wildcard_directory_names_are_literal(self):
        with self.contract.write_transaction() as connection:
            connection.execute("INSERT INTO asset(location,path,name,medium) VALUES('local',?,'e.mp4','video')",
                               ('R:\\Media\\100%_test\\e.mp4',))
            clause, args = media_folders.path_predicate('local', 'R:\\Media\\100%_test')
            self.assertEqual(connection.execute('SELECT count(*) FROM asset a WHERE ' + clause, args).fetchone()[0], 1)

    def test_category_rule_keeps_classification_without_creating_identity(self):
        self.save(purpose='category', name='')
        with self.contract.read_connection() as connection:
            self.assertEqual(connection.execute('SELECT count(*) FROM asset_entity').fetchone()[0], 0)
        self.assertEqual(self.read(folder=self.key())['rule']['purpose'], 'category')

    def test_preview_is_read_only_and_save_projects_with_own_source(self):
        preview = web_folders.w_folder_preview(self.contract, self.rule())
        self.assertEqual((preview['total'], preview['applicable']), (2, 2))
        with self.contract.read_connection() as connection:
            self.assertEqual(connection.execute('SELECT count(*) FROM asset_entity').fetchone()[0], 0)
        self.assertEqual(self.save()['applied'], 2)
        with self.contract.read_connection() as connection:
            values = connection.execute('SELECT id,creator,field_owners FROM asset ORDER BY id').fetchall()
            self.assertEqual([row['creator'] for row in values], ['作者甲', '作者甲', None, None])
            self.assertEqual(json.loads(values[0]['field_owners'])['creator'], 'user:directory-' + self.key())

    def test_changed_contents_reject_frozen_preview(self):
        body = self.rule()
        preview = web_folders.w_folder_preview(self.contract, body)
        with self.contract.write_transaction() as connection:
            write_owned_fields(connection, [1], {'creator': '其他人'}, 'user:manual')
        with self.assertRaisesRegex(ValueError, '重新预览') as caught:
            web_folders.w_folder_rule(self.contract, {**body, 'action': 'save', 'expected_revision': 0,
                                                     'plan_version': preview['plan_version']})
        self.assertEqual(caught.exception.code, 'errors.folderRules.planChanged')
        self.assertEqual(interface_text.text(f'server:{caught.exception.code}', language='en'),
                         'The directory contents or credits have changed. Preview again.')

    def test_conflicts_keep_manual_and_external_relations(self):
        with self.contract.write_transaction() as connection:
            write_owned_fields(connection, [1], {'creator': '其他人'}, 'user:manual')
            upsert_asset_entity(connection, kind='creator', name='其他人', asset_id=1, role='creator', source='user:manual')
        preview = web_folders.w_folder_preview(self.contract, self.rule())
        self.assertEqual([(row['reason'], row['reason_code']) for row in preview['conflicts']],
                         [('已有不同的归属', 'labels.folderRules.conflict.differentOwner')])
        result = self.save()
        self.assertEqual((result['applied'], result['conflicts']), (1, 1))
        with self.contract.read_connection() as connection:
            self.assertEqual(connection.execute('SELECT creator FROM asset WHERE id=1').fetchone()[0], '其他人')

    def test_remove_rule_only_withdraws_its_source_and_preserves_later_manual_edit(self):
        self.save()
        with self.contract.write_transaction() as connection:
            write_owned_fields(connection, [1], {'creator': '手动归属'}, 'user:manual')
        web_folders.w_folder_rule(self.contract, {'folder': self.key(), 'action': 'remove', 'expected_revision': 1})
        with self.contract.read_connection() as connection:
            self.assertEqual([row[0] for row in connection.execute('SELECT creator FROM asset WHERE id IN (1,2) ORDER BY id')], ['手动归属', None])
            self.assertEqual(connection.execute('SELECT count(*) FROM asset_entity').fetchone()[0], 0)

    def test_new_files_follow_enabled_rule_and_child_category_stops_inheritance(self):
        self.save(future=True)
        child = self.key('R:\\Media\\精选\\作者甲\\视频')
        self.save(folder=child, purpose='category', name='', future=False)
        with self.contract.write_transaction() as connection:
            for suffix in ('new.mp4', '视频\\new.mp4'):
                connection.execute("INSERT INTO asset(location,path,name,medium) VALUES('local',?,'new.mp4','video')",
                                   ('R:\\Media\\精选\\作者甲\\' + suffix,))
            self.assertEqual(folder_rules.apply_new(connection, [5, 6]), 1)
            self.assertEqual([row[0] for row in connection.execute('SELECT creator FROM asset WHERE id IN (5,6) ORDER BY id')], ['作者甲', None])

    def test_withdrawal_restores_an_empty_automatic_field_owner(self):
        with self.contract.write_transaction() as connection:
            write_owned_fields(connection, [1], {'creator': ''}, 'auto:seed')
        self.save()
        web_folders.w_folder_rule(self.contract, {'folder': self.key(), 'action': 'remove', 'expected_revision': 1})
        with self.contract.read_connection() as connection:
            row = connection.execute('SELECT creator,field_owners FROM asset WHERE id=1').fetchone()
            self.assertEqual(row['creator'], '')
            self.assertEqual(json.loads(row['field_owners'])['creator'], 'auto:seed')

    def test_rule_revision_rejects_concurrent_form_and_edit_replaces_own_projection(self):
        self.save()
        self.assertEqual(self.save(name='作者乙')['applied'], 2)
        with self.contract.read_connection() as connection:
            self.assertEqual(connection.execute('SELECT creator FROM asset WHERE id=1').fetchone()[0], '作者乙')
        with self.assertRaisesRegex(ValueError, '规则已变化'):
            web_folders.w_folder_rule(self.contract, {'folder': self.key(), 'action': 'remove', 'expected_revision': 0})

    def test_narrowing_rule_previews_withdrawal_and_binds_omitted_descendants(self):
        self.save()
        body = self.rule(recursive=False)
        preview = web_folders.w_folder_preview(self.contract, body)
        self.assertEqual((preview['total'], preview['withdrawn']), (1, 2))
        with self.contract.write_transaction() as connection:
            write_owned_fields(connection, [2], {'creator': '逐件确认'}, 'user:manual')
        with self.assertRaisesRegex(ValueError, '重新预览'):
            web_folders.w_folder_rule(self.contract, {**body, 'action': 'save', 'expected_revision': 1,
                                                     'plan_version': preview['plan_version']})
        self.save(recursive=False)
        with self.contract.read_connection() as connection:
            self.assertEqual(connection.execute('SELECT creator FROM asset WHERE id=2').fetchone()[0], '逐件确认')

    def test_performer_and_seller_use_existing_entity_contracts(self):
        self.save(purpose='performer', name='演示人物')
        with self.contract.read_connection() as connection:
            self.assertEqual(connection.execute("SELECT count(*) FROM asset_tag WHERE tag='performer:演示人物'").fetchone()[0], 2)
        self.save(purpose='seller', name='演示卖家')
        with self.contract.read_connection() as connection:
            self.assertEqual(connection.execute("SELECT count(*) FROM entity_classification WHERE value='seller' AND status='approved'").fetchone()[0], 1)
            self.assertEqual(connection.execute('SELECT count(*) FROM asset_tag').fetchone()[0], 0)

    def test_unknown_and_removed_directories_are_rejected(self):
        with self.assertRaisesRegex(ValueError, '目录不存在'):
            self.read(folder='missing')
        with self.contract.write_transaction() as connection:
            connection.execute("UPDATE asset SET disposal='trash' WHERE id IN (1,2)")
        with self.assertRaisesRegex(ValueError, '目录不存在'):
            self.read(folder=self.key())

    def test_scan_inherits_only_explicitly_enabled_directory_rule(self):
        self.save(future=True)
        media = self.root / 'media'
        target = media / '精选' / '作者甲' / 'scan.mp4'
        target.parent.mkdir(parents=True)
        target.write_bytes(b'synthetic media')
        result = scan.scan_location(self.path, 'local', 'R:\\Media',
                                    declared_roots={'local': ('R:\\Media',)}, mounts={'local': (media,)},
                                    windows=False, report=lambda _message: None)
        self.assertEqual(len(result.new_ids), 1)
        with self.contract.read_connection() as connection:
            value = connection.execute('SELECT creator FROM asset WHERE id=?', (result.new_ids[0],)).fetchone()[0]
        self.assertEqual(value, '作者甲')

    def test_name_suggestions_are_read_only_and_reuse_confirmed_assignment(self):
        from peach import web_catalog_membership as membership
        with self.contract.write_transaction() as connection:
            entity_id = upsert_asset_entity(connection, kind='performer', name='演示人物',
                                           asset_id=3, role='performer', source='user:manual')
            connection.execute('INSERT INTO entity_alias(entity_id,alias,normalized_alias,source,confidence) '
                               "VALUES(?,'作者甲','作者甲','user:manual',1)", (entity_id,))
        request = {'folder': self.key(), 'recursive': '1'}
        before = self.contract.db_path.read_bytes()
        result = membership.q_catalog_assignment_suggestions(self.contract, request)
        self.assertEqual(result['checked'], 2)
        group = next(group for group in result['groups'] if group['id'] == entity_id)
        self.assertEqual([asset['id'] for asset in group['assets']], [1, 2])
        self.assertIn({'source': 'directory', 'value': '作者甲'}, group['assets'][0]['evidence'])
        self.assertEqual(self.contract.db_path.read_bytes(), before)
        selection = {'kind': 'performer', 'entity_ids': [entity_id], 'asset_ids': [1]}
        preview = membership.w_catalog_membership_preview(self.contract, selection)
        membership.w_catalog_membership(self.contract, {**selection, 'operation': 'add', 'token': preview['token']})
        refreshed = membership.q_catalog_assignment_suggestions(self.contract, request)
        group = next(group for group in refreshed['groups'] if group['id'] == entity_id)
        self.assertEqual([asset['id'] for asset in group['assets']], [2])
        from peach.item_edit import apply_item_edit
        from peach.web_catalog import write_item_tag
        with self.contract.write_transaction() as connection:
            apply_item_edit(connection, 1, {'performers': {'remove': [{'id': entity_id}]}}, write_tag=write_item_tag)
        removed = membership.q_catalog_assignment_suggestions(self.contract, request)
        group = next(group for group in removed['groups'] if group['id'] == entity_id)
        self.assertEqual([asset['id'] for asset in group['assets']], [2])

    def test_explicit_new_names_stay_pending_and_folder_scope_is_respected(self):
        from peach import web_catalog_membership as membership
        with self.contract.write_transaction() as connection:
            connection.execute("UPDATE asset SET name='[演员：演示新人物][厂牌：演示厂牌]旅行.mpeg' WHERE id=1")
            connection.execute("UPDATE asset SET name='演示前缀-日记.mp4' WHERE id=2")
        result = membership.q_catalog_assignment_suggestions(self.contract, {'folder': self.key(), 'recursive': '0'})
        self.assertEqual(result['checked'], 1)
        self.assertEqual({(group['kind'], group['name'], group['id']) for group in result['groups']},
                         {('performer', '演示新人物', None), ('studio', '演示厂牌', None)})
        with self.contract.read_connection() as connection:
            self.assertEqual(connection.execute('SELECT count(*) FROM entity').fetchone()[0], 0)
            self.assertEqual(connection.execute('SELECT count(*) FROM asset_entity').fetchone()[0], 0)
        nested = membership.q_catalog_assignment_suggestions(self.contract, {'folder': self.key()})
        guess = next(group for group in nested['groups'] if group['name'] == '演示前缀')
        self.assertTrue(guess['tentative'])
        with self.assertRaises(ValueError):
            membership.q_catalog_assignment_suggestions(self.contract, {})
        with self.assertRaises(ValueError):
            membership.q_catalog_assignment_suggestions(self.contract, {'folder': 'not-a-directory'})

    def test_same_alias_never_silently_chooses_one_identity(self):
        from peach import catalog_suggestions
        with self.contract.write_transaction() as connection:
            for name in ('演示人物甲', '演示人物乙'):
                entity_id = upsert_asset_entity(connection, kind='performer', name=name,
                                               asset_id=3, role='performer', source='user:manual')
                connection.execute('INSERT INTO entity_alias(entity_id,alias,normalized_alias,source,confidence) '
                                   "VALUES(?,'共同别名','共同别名','user:manual',1)", (entity_id,))
        with self.contract.read_connection() as connection:
            result = catalog_suggestions.collect(connection, [
                {'id': 1, 'location': 'local', 'path': r'R:\Media\共同别名-作品.mp4',
                 'name': '共同别名-作品.mp4'},
                {'id': 2, 'location': 'local', 'path': r'R:\Media\不是共同别名的人.mp4',
                 'name': '不是共同别名的人.mp4'},
            ], {'local': (r'R:\Media',)})
        self.assertEqual({group['name'] for group in result}, {'演示人物甲', '演示人物乙'})
        self.assertTrue(all([asset['id'] for asset in group['assets']] == [1] for group in result))
