CREATE TABLE auto_import_work (
    asset_id INTEGER PRIMARY KEY REFERENCES asset(id) ON DELETE CASCADE,
    collect INTEGER NOT NULL CHECK (collect IN (0, 1)),
    organize INTEGER NOT NULL CHECK (organize IN (0, 1)),
    run_id INTEGER REFERENCES task_run(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER cleanup_auto_import_work AFTER DELETE ON asset BEGIN
    DELETE FROM auto_import_work WHERE asset_id=OLD.id;
END;

CREATE TRIGGER cleanup_auto_import_run AFTER DELETE ON task_run BEGIN
    DELETE FROM auto_import_work WHERE run_id=OLD.id;
END;

INSERT INTO ledger_revision(tbl) VALUES('auto_import_work');
CREATE TRIGGER rev_auto_import_work_insert AFTER INSERT ON auto_import_work BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='auto_import_work';
END;
CREATE TRIGGER rev_auto_import_work_update AFTER UPDATE ON auto_import_work BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='auto_import_work';
END;
CREATE TRIGGER rev_auto_import_work_delete AFTER DELETE ON auto_import_work BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='auto_import_work';
END;
