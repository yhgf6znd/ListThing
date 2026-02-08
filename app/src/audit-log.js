const AUDIT_LOG_TABLE = `CREATE TABLE IF NOT EXISTS audit_log (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  summary TEXT
);`;

export function ensureAuditLogTable(db) {
  if (!db) return;
  db.exec({ sql: AUDIT_LOG_TABLE });
}

export function addAuditLog(db, entry) {
  if (!db) return;
  ensureAuditLogTable(db);
  const record = {
    id: entry.id || crypto.randomUUID(),
    timestamp: entry.timestamp || new Date().toISOString(),
    action: entry.action || 'unknown',
    entity_type: entry.entity_type || 'unknown',
    entity_id: entry.entity_id || null,
    summary: entry.summary || null,
  };
  db.exec({
    sql: 'INSERT INTO audit_log (id, timestamp, action, entity_type, entity_id, summary) VALUES (?, ?, ?, ?, ?, ?)',
    bind: [
      record.id,
      record.timestamp,
      record.action,
      record.entity_type,
      record.entity_id,
      record.summary,
    ],
  });
  return record;
}

export function listAuditLogs(db) {
  if (!db) return [];
  ensureAuditLogTable(db);
  return (
    db.exec({
      sql: 'SELECT * FROM audit_log ORDER BY timestamp DESC',
      rowMode: 'object',
      returnValue: 'resultRows',
    }) || []
  );
}
