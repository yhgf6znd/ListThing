import { describe, it, expect } from 'vitest';
import { auditEncryptedRecords } from '../src/sqlite-audit';

function makeAuditDb({ columns = [], rows = [] }) {
  return {
    exec: ({ sql }) => {
      if (sql.startsWith('PRAGMA table_info')) {
        return columns;
      }
      if (sql.startsWith('SELECT cipher_b64')) {
        return rows;
      }
      return [];
    },
  };
}

describe('sqlite audit', () => {
  it('passes when schema and base64 fields are valid', () => {
    const db = makeAuditDb({
      columns: [
        { name: 'id' },
        { name: 'template_id' },
        { name: 'cipher_b64' },
        { name: 'nonce_b64' },
        { name: 'created_at' },
      ],
      rows: [
        { cipher_b64: 'YWJjZA==', nonce_b64: 'YWJjZA==' },
      ],
    });

    const result = auditEncryptedRecords(db);
    expect(result.ok).toBe(true);
    expect(result.extras).toHaveLength(0);
    expect(result.missing).toHaveLength(0);
  });

  it('reports missing columns or invalid base64', () => {
    const db = makeAuditDb({
      columns: [
        { name: 'id' },
        { name: 'template_id' },
        { name: 'cipher_b64' },
      ],
      rows: [
        { cipher_b64: 'not base64', nonce_b64: '***' },
      ],
    });

    const result = auditEncryptedRecords(db);
    expect(result.ok).toBe(false);
    expect(result.missing).toContain('nonce_b64');
    expect(result.invalidCipherCount).toBeGreaterThan(0);
    expect(result.invalidNonceCount).toBeGreaterThan(0);
  });
});
