-- 将 FTS5 虚表 `asset_search` 的 `rowid` 对齐 `asset.id`，按 `rowid` 执行点删与更新，
-- 避免按 `asset_id UNINDEXED` 全表扫描带来的批量删除退化。
DROP TRIGGER IF EXISTS asset_search_asset_insert;
DROP TRIGGER IF EXISTS asset_search_asset_update;
DROP TRIGGER IF EXISTS asset_search_asset_delete;
DROP TRIGGER IF EXISTS asset_search_relation_insert;
DROP TRIGGER IF EXISTS asset_search_relation_delete;
DROP TRIGGER IF EXISTS asset_search_relation_update;
DROP TRIGGER IF EXISTS asset_search_entity_update;
DROP TRIGGER IF EXISTS asset_search_alias_insert;
DROP TRIGGER IF EXISTS asset_search_alias_delete;
DROP TRIGGER IF EXISTS asset_search_alias_update;
DROP TRIGGER IF EXISTS asset_search_term_insert;
DROP TRIGGER IF EXISTS asset_search_term_delete;
DROP TRIGGER IF EXISTS asset_search_term_update;

DROP TABLE asset_search;
CREATE VIRTUAL TABLE asset_search USING fts5(
  asset_id UNINDEXED,
  name,
  code,
  entities,
  search_terms,
  tokenize='trigram'
);
INSERT INTO asset_search(rowid,asset_id,name,code,entities,search_terms)
SELECT asset_id,asset_id,name,code,entities,search_terms FROM asset_search_source;

CREATE TRIGGER asset_search_asset_insert AFTER INSERT ON asset BEGIN
  INSERT INTO asset_search(rowid,asset_id,name,code,entities,search_terms)
  SELECT asset_id,asset_id,name,code,entities,search_terms FROM asset_search_source WHERE asset_id=NEW.id;
END;

CREATE TRIGGER asset_search_asset_update
AFTER UPDATE OF name,code,catalog_title,original_title ON asset BEGIN
  DELETE FROM asset_search WHERE rowid=OLD.id;
  INSERT INTO asset_search(rowid,asset_id,name,code,entities,search_terms)
  SELECT asset_id,asset_id,name,code,entities,search_terms FROM asset_search_source WHERE asset_id=NEW.id;
END;

CREATE TRIGGER asset_search_asset_delete AFTER DELETE ON asset BEGIN
  DELETE FROM asset_search WHERE rowid=OLD.id;
END;

CREATE TRIGGER asset_search_relation_insert AFTER INSERT ON asset_entity BEGIN
  DELETE FROM asset_search WHERE rowid=NEW.asset_id;
  INSERT INTO asset_search(rowid,asset_id,name,code,entities,search_terms)
  SELECT asset_id,asset_id,name,code,entities,search_terms FROM asset_search_source WHERE asset_id=NEW.asset_id;
END;

CREATE TRIGGER asset_search_relation_delete AFTER DELETE ON asset_entity BEGIN
  DELETE FROM asset_search WHERE rowid=OLD.asset_id;
  INSERT INTO asset_search(rowid,asset_id,name,code,entities,search_terms)
  SELECT asset_id,asset_id,name,code,entities,search_terms FROM asset_search_source WHERE asset_id=OLD.asset_id;
END;

CREATE TRIGGER asset_search_relation_update AFTER UPDATE OF asset_id,entity_id ON asset_entity BEGIN
  DELETE FROM asset_search WHERE rowid IN (OLD.asset_id,NEW.asset_id);
  INSERT INTO asset_search(rowid,asset_id,name,code,entities,search_terms)
  SELECT asset_id,asset_id,name,code,entities,search_terms FROM asset_search_source
  WHERE asset_id IN (OLD.asset_id,NEW.asset_id);
END;

CREATE TRIGGER asset_search_entity_update AFTER UPDATE OF canonical_name ON entity BEGIN
  DELETE FROM asset_search WHERE rowid IN (
    SELECT asset_id FROM asset_entity WHERE entity_id=NEW.id
  );
  INSERT INTO asset_search(rowid,asset_id,name,code,entities,search_terms)
  SELECT asset_id,asset_id,name,code,entities,search_terms FROM asset_search_source
  WHERE asset_id IN (SELECT asset_id FROM asset_entity WHERE entity_id=NEW.id);
END;

CREATE TRIGGER asset_search_alias_insert AFTER INSERT ON entity_alias BEGIN
  DELETE FROM asset_search WHERE rowid IN (
    SELECT asset_id FROM asset_entity WHERE entity_id=NEW.entity_id
  );
  INSERT INTO asset_search(rowid,asset_id,name,code,entities,search_terms)
  SELECT asset_id,asset_id,name,code,entities,search_terms FROM asset_search_source
  WHERE asset_id IN (SELECT asset_id FROM asset_entity WHERE entity_id=NEW.entity_id);
END;

CREATE TRIGGER asset_search_alias_delete AFTER DELETE ON entity_alias BEGIN
  DELETE FROM asset_search WHERE rowid IN (
    SELECT asset_id FROM asset_entity WHERE entity_id=OLD.entity_id
  );
  INSERT INTO asset_search(rowid,asset_id,name,code,entities,search_terms)
  SELECT asset_id,asset_id,name,code,entities,search_terms FROM asset_search_source
  WHERE asset_id IN (SELECT asset_id FROM asset_entity WHERE entity_id=OLD.entity_id);
END;

CREATE TRIGGER asset_search_alias_update AFTER UPDATE OF alias,entity_id ON entity_alias BEGIN
  DELETE FROM asset_search WHERE rowid IN (
    SELECT asset_id FROM asset_entity WHERE entity_id IN (OLD.entity_id,NEW.entity_id)
  );
  INSERT INTO asset_search(rowid,asset_id,name,code,entities,search_terms)
  SELECT asset_id,asset_id,name,code,entities,search_terms FROM asset_search_source
  WHERE asset_id IN (
    SELECT asset_id FROM asset_entity WHERE entity_id IN (OLD.entity_id,NEW.entity_id)
  );
END;

CREATE TRIGGER asset_search_term_insert AFTER INSERT ON entity_search_term BEGIN
  DELETE FROM asset_search WHERE rowid IN (
    SELECT asset_id FROM asset_entity WHERE entity_id=NEW.entity_id
  );
  INSERT INTO asset_search(rowid,asset_id,name,code,entities,search_terms)
  SELECT asset_id,asset_id,name,code,entities,search_terms FROM asset_search_source
  WHERE asset_id IN (SELECT asset_id FROM asset_entity WHERE entity_id=NEW.entity_id);
END;

CREATE TRIGGER asset_search_term_delete AFTER DELETE ON entity_search_term BEGIN
  DELETE FROM asset_search WHERE rowid IN (
    SELECT asset_id FROM asset_entity WHERE entity_id=OLD.entity_id
  );
  INSERT INTO asset_search(rowid,asset_id,name,code,entities,search_terms)
  SELECT asset_id,asset_id,name,code,entities,search_terms FROM asset_search_source
  WHERE asset_id IN (SELECT asset_id FROM asset_entity WHERE entity_id=OLD.entity_id);
END;

CREATE TRIGGER asset_search_term_update AFTER UPDATE OF term,entity_id ON entity_search_term BEGIN
  DELETE FROM asset_search WHERE rowid IN (
    SELECT asset_id FROM asset_entity WHERE entity_id IN (OLD.entity_id,NEW.entity_id)
  );
  INSERT INTO asset_search(rowid,asset_id,name,code,entities,search_terms)
  SELECT asset_id,asset_id,name,code,entities,search_terms FROM asset_search_source
  WHERE asset_id IN (
    SELECT asset_id FROM asset_entity WHERE entity_id IN (OLD.entity_id,NEW.entity_id)
  );
END;
