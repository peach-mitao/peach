CREATE TABLE organize_link (
    asset_id INTEGER PRIMARY KEY REFERENCES asset(id) ON DELETE CASCADE,
    location TEXT NOT NULL,
    source_path TEXT NOT NULL,
    target_path TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('hardlink', 'symlink')),
    UNIQUE (location, source_path)
);

CREATE INDEX organize_link_source ON organize_link(location, source_path);

INSERT INTO ledger_revision(tbl, n) VALUES('organize_link', 0);
CREATE TRIGGER rev_organize_link_insert AFTER INSERT ON organize_link BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='organize_link';
END;
CREATE TRIGGER rev_organize_link_update AFTER UPDATE ON organize_link BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='organize_link';
END;
CREATE TRIGGER rev_organize_link_delete AFTER DELETE ON organize_link BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='organize_link';
END;
CREATE TRIGGER organize_link_asset_delete AFTER DELETE ON asset BEGIN
    DELETE FROM organize_link WHERE asset_id=OLD.id;
END;
