import { describe, it, expect } from 'vitest';
import { ensureAuditLogTable, addAuditLog, listAuditLogs } from '../src/audit-log';

function makeDb() {
  const rows = [];
  const exec = ({ sql, bind, rowMode, returnValue }) => {
    if (sql.startsWith('CREATE TABLE')) return [];
    if (sql.startsWith('INSERT INTO audit_log')) {
      rows.push({
        id: bind[0],
        timestamp: bind[1],
        action: bind[2],
        entity_type: bind[3],
        entity_id: bind[4],
        summary: bind[5],
      });
      return [];
    }
    if (sql.startsWith('SELECT * FROM audit_log')) {
      return rows;
    }
    if (rowMode === 'object' && returnValue === 'resultRows') {
      return rows;
    }
    return [];
  };
  return { exec };
}

describe('audit log helpers', () => {
  it('writes and reads audit logs', () => {
    const db = makeDb();
    ensureAuditLogTable(db);
    const entry = addAuditLog(db, {
      id: 'audit-1',
      action: 'create',
      entity_type: 'record',
      entity_id: 'r1',
      summary: 'Created record',
    });

    const logs = listAuditLogs(db);
    expect(logs).toHaveLength(1);
    expect(logs[0].id).toBe('audit-1');
    expect(entry.action).toBe('create');
  });
});
