# Phase 2 - SQLite Schema (V1)

## Schema Version
- Store a schema version in the `meta` table (`schema_version = 1`).

## Tables

### meta
Tracks schema and crypto parameters.

```sql
CREATE TABLE IF NOT EXISTS meta (
  schema_version INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  salt_b64 TEXT NOT NULL,
  kdf_params TEXT NOT NULL
);
```

### templates
Stores template metadata and field definitions.

```sql
CREATE TABLE IF NOT EXISTS templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  source TEXT NOT NULL,
  created_at TEXT NOT NULL,
  fields_json TEXT NOT NULL
);
```

### records
Stores encrypted record payloads only.

```sql
CREATE TABLE IF NOT EXISTS records (
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL,
  cipher_b64 TEXT NOT NULL,
  nonce_b64 TEXT NOT NULL,
  created_at TEXT NOT NULL
);
```

## Migration Strategy
- On load, read `schema_version` from `meta`.
- If version is missing or unsupported, block writes and show a migration warning.
