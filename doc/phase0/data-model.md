# Phase 0 - Default Data Model (V1)

## Purpose
Define the default, minimal data model for ListThing. This model is intentionally simple to support a stable baseline while allowing future user customization and schema evolution.

## Versioning
- `schema_version`: `1`
- All migrations must bump `schema_version` and define migration rules.

## Entities

### Meta
Stored once per database.

```json
{
  "schema_version": 1,
  "created_at": "2026-02-07T01:40:00.000Z",
  "salt_b64": "<base64>",
  "kdf_params": {
    "algorithm": "PBKDF2",
    "hash": "SHA-256",
    "iterations": 120000,
    "salt_bytes": 16,
    "key_bytes": 32
  }
}
```

### Template
Defines a record schema. V1 supports one active schema per template.

```json
{
  "id": "<uuid>",
  "name": "Home Inventory",
  "source": "preset",
  "created_at": "2026-02-07T01:40:00.000Z",
  "fields": [
    {
      "id": "<uuid>",
      "label": "Item",
      "type": "text"
    },
    {
      "id": "<uuid>",
      "label": "Serial Number",
      "type": "text"
    },
    {
      "id": "<uuid>",
      "label": "Estimated Value",
      "type": "number"
    }
  ]
}
```

#### Field (V1)
- `id`: stable UUID for use in record payloads
- `label`: display label
- `type`: `text | number | date | secret`

Future optional fields (reserved, not used in V1):
- `required`: boolean
- `options`: string[] (for select fields)
- `format`: string (for specialized date/number formats)

### Record
Stores encrypted payload only.

```json
{
  "id": "<uuid>",
  "template_id": "<uuid>",
  "cipher_b64": "<base64>",
  "nonce_b64": "<base64>",
  "created_at": "2026-02-07T01:40:00.000Z"
}
```

### Record Payload
Payload is encrypted and stored as JSON. V1 uses `field_id -> value` mapping.

```json
{
  "<field_uuid_1>": "Laptop",
  "<field_uuid_2>": "ABC-123-XYZ",
  "<field_uuid_3>": 1500
}
```

## SQLite Mapping (V1)
- `meta` table
  - `schema_version` INTEGER
  - `created_at` TEXT
  - `salt_b64` TEXT
  - `kdf_params` TEXT (JSON)

- `templates` table
  - `id` TEXT PRIMARY KEY
  - `name` TEXT
  - `source` TEXT
  - `created_at` TEXT
  - `fields_json` TEXT (JSON array)

- `records` table
  - `id` TEXT PRIMARY KEY
  - `template_id` TEXT
  - `cipher_b64` TEXT
  - `nonce_b64` TEXT
  - `created_at` TEXT

## Notes
- Template names are stored in plaintext. This is acceptable in V1 but should be documented in the threat model.
- Field labels are stored in plaintext within `templates.fields`. Values are encrypted.
- Future customization will allow additional field types and per-template schema revisions.
