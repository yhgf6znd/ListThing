import { describe, it, expect, vi } from 'vitest';
import { ensureMergeLogTable, addMergeLog, listMergeLogs } from '../src/merge-log';

function makeDb() {
  const rows = [];
  const exec = vi.fn(({ sql, bind, rowMode, returnValue }) => {
    if (sql.startsWith('CREATE TABLE')) return [];
    if (sql.startsWith('INSERT INTO merge_log')) {
      rows.push({
        id: bind[0],
        timestamp: bind[1],
        mode: bind[2],
        templates_added: bind[3],
        records_added: bind[4],
        conflict_count: bind[5],
        notes: bind[6],
      });
      return [];
    }
    if (sql.startsWith('SELECT * FROM merge_log')) {
      return rows;
    }
    if (rowMode === 'object' && returnValue === 'resultRows') {
      return rows;
    }
    return [];
  });
  return { exec };
}

describe('merge log helpers', () => {
  it('writes and reads merge logs', () => {
    const db = makeDb();
    ensureMergeLogTable(db);
    const entry = addMergeLog(db, {
      id: 'log-1',
      mode: 'append',
      templates_added: 2,
      records_added: 3,
      conflict_count: 1,
      notes: 'test',
    });

    const logs = listMergeLogs(db);
    expect(logs).toHaveLength(1);
    expect(logs[0].id).toBe('log-1');
    expect(entry.mode).toBe('append');
  });
});
