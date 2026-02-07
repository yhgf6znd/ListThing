# Phase 2 - SQLite Store API

## Overview
The SQLite store replaces the localStorage store while keeping the same API surface used by the UI.

## Store Responsibilities
- Initialize the database (schema + meta).
- Provide template CRUD.
- Provide record CRUD.
- Serialize/deserialize JSON fields.

## Proposed API (mirrors current store)
- `getMeta()`
- `listTemplates()`
- `addTemplate(template)`
- `listRecords()`
- `addRecord(templateId, payload)`
- `decryptRecord(record)`
- `exportSqlite()` (later Phase 3)

## Notes
- Template fields are stored as JSON in `templates.fields_json`.
- Record payloads are encrypted before insert.
- Keep a small in-memory cache for list rendering.
