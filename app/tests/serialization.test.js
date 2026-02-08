import { describe, it, expect } from 'vitest';
import { initSqliteStore } from '../src/sqlite-store';
import { initSqlite } from '../src/sqlite';

vi.mock('../src/sqlite', () => ({
  initSqlite: vi.fn(),
}));

import { vi } from 'vitest';

function makeDb() {
  const tables = { meta: [], templates: [], records: [], merge_log: [], audit_log: [] };
  const exec = ({ sql, bind = [], rowMode, returnValue }) => {
    if (sql.startsWith('CREATE TABLE')) return [];
    if (sql.startsWith('SELECT schema_version')) {
      return tables.meta.length
        ? [{
            schema_version: tables.meta[0].schema_version,
            created_at: tables.meta[0].created_at,
            salt_b64: tables.meta[0].salt_b64,
            kdf_params: tables.meta[0].kdf_params,
          }]
        : [];
    }
    if (sql.startsWith('INSERT INTO meta')) {
      const [schema_version, created_at, salt_b64, kdf_params] = bind;
      tables.meta = [{ schema_version, created_at, salt_b64, kdf_params }];
      return [];
    }
    if (sql.startsWith('SELECT * FROM templates')) return tables.templates;
    if (sql.startsWith('SELECT * FROM records')) return tables.records;
    if (sql.startsWith('INSERT INTO templates')) {
      const [id, name, source, created_at, fields_json] = bind;
      tables.templates.push({ id, name, source, created_at, fields_json });
      return [];
    }
    if (sql.startsWith('INSERT INTO records')) {
      const [id, template_id, cipher_b64, nonce_b64, created_at, tags_json] = bind;
      tables.records.push({ id, template_id, cipher_b64, nonce_b64, created_at, tags_json });
      return [];
    }
    if (rowMode === 'object' && returnValue === 'resultRows') return [];
    return [];
  };
  return { exec };
}

describe('serialization round trips', () => {
  it('exports and imports JSON with empty payloads', async () => {
    const db = makeDb();
    initSqlite.mockResolvedValue({ oo1: { DB: vi.fn(() => db) } });

    const store = await initSqliteStore('password');
    const json = store.exportJson();
    const result = store.importJson(json, 'replace');

    expect(result.templates).toHaveLength(0);
    expect(result.records).toHaveLength(0);
  });
});
