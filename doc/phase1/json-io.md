# Phase 1 - JSON Export/Import

## Format
Matches Phase 0 data model:
- `meta`
- `templates`
- `records`

## Export
- Serialize current in-memory state to JSON.
- Provide `.json` download.

## Import
- Validate schema version.
- Support merge modes: replace, keep-local, keep-imported, append.
- Provide error handling for invalid JSON.
