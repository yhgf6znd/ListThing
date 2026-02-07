const EXPECTED_RECORD_COLUMNS = [
  'id',
  'template_id',
  'cipher_b64',
  'nonce_b64',
  'created_at'
];

const BASE64_RE = /^[A-Za-z0-9+/=]+$/;

function queryAll(db, sql, bind = []) {
  return db.exec({ sql, bind, rowMode: 'object', returnValue: 'resultRows' }) || [];
}

export function auditEncryptedRecords(db) {
  const columns = queryAll(db, 'PRAGMA table_info(records)');
  const names = columns.map((col) => col.name);
  const extras = names.filter((name) => !EXPECTED_RECORD_COLUMNS.includes(name));
  const missing = EXPECTED_RECORD_COLUMNS.filter((name) => !names.includes(name));

  const sample = queryAll(db, 'SELECT cipher_b64, nonce_b64 FROM records LIMIT 25');
  const invalidCipher = sample.filter((row) => !BASE64_RE.test(row.cipher_b64 || ''));
  const invalidNonce = sample.filter((row) => !BASE64_RE.test(row.nonce_b64 || ''));

  return {
    ok: extras.length === 0 && missing.length === 0 && invalidCipher.length === 0 && invalidNonce.length === 0,
    extras,
    missing,
    invalidCipherCount: invalidCipher.length,
    invalidNonceCount: invalidNonce.length
  };
}
