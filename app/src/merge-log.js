const MERGE_LOG_TABLE = `CREATE TABLE IF NOT EXISTS merge_log (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL,
  mode TEXT NOT NULL,
  templates_added INTEGER NOT NULL,
  records_added INTEGER NOT NULL,
  conflict_count INTEGER NOT NULL,
  notes TEXT
);`;

export function ensureMergeLogTable(db) {
  if (!db) return;
  db.exec({ sql: MERGE_LOG_TABLE });
}

export function addMergeLog(db, entry) {
  if (!db) return;
  ensureMergeLogTable(db);
  const record = {
    id: entry.id || crypto.randomUUID(),
    timestamp: entry.timestamp || new Date().toISOString(),
    mode: entry.mode || 'unknown',
    templates_added: entry.templates_added ?? 0,
    records_added: entry.records_added ?? 0,
    conflict_count: entry.conflict_count ?? 0,
    notes: entry.notes || null,
  };
  db.exec({
    sql: 'INSERT INTO merge_log (id, timestamp, mode, templates_added, records_added, conflict_count, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
    bind: [
      record.id,
      record.timestamp,
      record.mode,
      record.templates_added,
      record.records_added,
      record.conflict_count,
      record.notes,
    ],
  });
  return record;
}

export function listMergeLogs(db) {
  if (!db) return [];
  ensureMergeLogTable(db);
  return (
    db.exec({
      sql: 'SELECT * FROM merge_log ORDER BY timestamp DESC',
      rowMode: 'object',
      returnValue: 'resultRows',
    }) || []
  );
}
