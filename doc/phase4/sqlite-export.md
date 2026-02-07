# Phase 4 - SQLite Export

## Flow
1. User clicks “Download SQLite”.
2. Store exports current DB as bytes using `db.export()` or `sqlite3_js_db_export`.
3. UI downloads file as `<account_name>.sqlite` (slugified account name).

## Notes
- Export should use the active account DB.
- Do not export plaintext values.
- If export is unavailable, surface a clear error in the UI.
