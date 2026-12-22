-- 扫描与目录筛选索引，以及跳过仅刷新观测时间（last_seen）的修订触发。
--
-- 路径前缀筛选改用表达索引 `idx_asset_location_path_nocase` 配合 `[prefix\, prefix])` 范围条件，
-- 保持 `asset.path` 的原始大小写写法与重复路径复核语义不变，同时避免全表扫描。
-- `last_seen` 仅记录最近一次扫描观测时间，未变更文件的观测刷新不改变编目内容或统计结果，
-- 不应推动 `asset` 与 `asset_catalog` 版本号。
CREATE INDEX IF NOT EXISTS idx_asset_location_path_nocase
  ON asset(location, replace(path, '/', char(92)) COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS idx_asset_location_disposal_medium
  ON asset(location, disposal, medium);

DROP TRIGGER rev_asset_update;
CREATE TRIGGER rev_asset_update AFTER UPDATE OF
  id, location, path, name, medium, size, mtime, hash_kind, hash, creator, studio, series, code,
  duration, width, height, vcodec, fps, has_audio, ctx_length, ctx_orient, ctx_quality, ctx_pace,
  ctx_people, play_count, rating, o_count, watch_ratio, source_id, stash_scene_id, snapshot_path,
  first_seen, feedback, disposal, feedback_at, release_date, catalog_title,
  original_title, field_owners, mutation_revision, region, disposal_reason
ON asset BEGIN
  UPDATE ledger_revision SET n=n+1 WHERE tbl='asset';
END;

DROP TRIGGER rev_asset_catalog_update;
CREATE TRIGGER rev_asset_catalog_update AFTER UPDATE OF
  id, location, path, name, medium, size, mtime, hash_kind, hash, creator, studio, series, code,
  duration, width, height, vcodec, fps, has_audio, ctx_length, ctx_orient, ctx_quality, ctx_pace,
  ctx_people, rating, o_count, watch_ratio, source_id, stash_scene_id,
  first_seen, feedback, disposal, feedback_at, release_date, catalog_title,
  original_title, field_owners, mutation_revision, region, disposal_reason
ON asset BEGIN
  UPDATE ledger_revision SET n=n+1 WHERE tbl='asset_catalog';
END;
