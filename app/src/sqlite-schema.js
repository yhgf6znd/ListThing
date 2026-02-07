export const SCHEMA_VERSION = 1;

export const SCHEMA_DDL = [
  `CREATE TABLE IF NOT EXISTS meta (
    schema_version INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    salt_b64 TEXT NOT NULL,
    kdf_params TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS templates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    source TEXT NOT NULL,
    created_at TEXT NOT NULL,
    fields_json TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS records (
    id TEXT PRIMARY KEY,
    template_id TEXT NOT NULL,
    cipher_b64 TEXT NOT NULL,
    nonce_b64 TEXT NOT NULL,
    created_at TEXT NOT NULL,
    tags_json TEXT
  );`,
];

export const META_SELECT_SQL =
  "SELECT schema_version, created_at, salt_b64, kdf_params FROM meta LIMIT 1";

export function buildMetaInsert(meta) {
  return {
    sql: "INSERT INTO meta (schema_version, created_at, salt_b64, kdf_params) VALUES (?, ?, ?, ?)",
    params: [
      meta.schema_version,
      meta.created_at,
      meta.salt_b64,
      JSON.stringify(meta.kdf_params),
    ],
  };
}
