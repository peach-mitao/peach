CREATE TABLE library_adoption_batch (
  id TEXT PRIMARY KEY,
  directory TEXT NOT NULL,
  groups_json TEXT NOT NULL,
  fingerprint TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('applying','applied','partial','reverted')),
  counts_json TEXT NOT NULL DEFAULT '{}',
  rollback_counts_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  reverted_at TEXT
);

CREATE TABLE library_adoption_change (
  batch_id TEXT NOT NULL REFERENCES library_adoption_batch(id) ON DELETE CASCADE,
  asset_id INTEGER NOT NULL,
  path TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('asset','field','cover','preference','playback','cast','entity','tag')),
  key TEXT NOT NULL,
  before_json TEXT NOT NULL,
  after_json TEXT NOT NULL,
  superseded INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(batch_id,asset_id,kind,key)
);
CREATE INDEX idx_library_adoption_change_asset ON library_adoption_change(asset_id);

INSERT INTO ledger_revision(tbl) VALUES ('library_adoption_batch'), ('library_adoption_change');

CREATE TRIGGER rev_library_adoption_batch_insert AFTER INSERT ON library_adoption_batch BEGIN
  UPDATE ledger_revision SET n=n+1 WHERE tbl='library_adoption_batch';
END;
CREATE TRIGGER rev_library_adoption_batch_update AFTER UPDATE ON library_adoption_batch BEGIN
  UPDATE ledger_revision SET n=n+1 WHERE tbl='library_adoption_batch';
END;
CREATE TRIGGER rev_library_adoption_batch_delete AFTER DELETE ON library_adoption_batch BEGIN
  UPDATE ledger_revision SET n=n+1 WHERE tbl='library_adoption_batch';
END;
CREATE TRIGGER rev_library_adoption_change_insert AFTER INSERT ON library_adoption_change BEGIN
  UPDATE ledger_revision SET n=n+1 WHERE tbl='library_adoption_change';
END;
CREATE TRIGGER rev_library_adoption_change_update AFTER UPDATE ON library_adoption_change BEGIN
  UPDATE ledger_revision SET n=n+1 WHERE tbl='library_adoption_change';
END;
CREATE TRIGGER rev_library_adoption_change_delete AFTER DELETE ON library_adoption_change BEGIN
  UPDATE ledger_revision SET n=n+1 WHERE tbl='library_adoption_change';
END;

CREATE TRIGGER library_adoption_play_count_changed AFTER UPDATE OF play_count ON asset BEGIN
  UPDATE library_adoption_change SET superseded=1 WHERE asset_id=NEW.id AND kind='playback' AND key='play_count';
END;
CREATE TRIGGER library_adoption_last_played_changed AFTER UPDATE OF last_played ON asset BEGIN
  UPDATE library_adoption_change SET superseded=1 WHERE asset_id=NEW.id AND kind='playback' AND key='last_played';
END;
CREATE TRIGGER library_adoption_max_reached_changed AFTER UPDATE OF max_reached ON asset BEGIN
  UPDATE library_adoption_change SET superseded=1 WHERE asset_id=NEW.id AND kind='playback' AND key='max_reached';
END;
CREATE TRIGGER library_adoption_leave_ratio_changed AFTER UPDATE OF leave_ratio ON asset BEGIN
  UPDATE library_adoption_change SET superseded=1 WHERE asset_id=NEW.id AND kind='playback' AND key='leave_ratio';
END;
CREATE TRIGGER library_adoption_rating_changed AFTER UPDATE OF rating ON asset BEGIN
  UPDATE library_adoption_change SET superseded=1 WHERE asset_id=NEW.id AND kind='playback' AND key='rating';
END;
