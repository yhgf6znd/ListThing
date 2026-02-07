# Phase 4 - SQLite Export

## Flow
1. User clicks “Download SQLite”.
2. Store exports current DB as bytes.
3. UI downloads file as `<account_name>.sqlite`.

## Notes
- Export should use the active account DB.
- Do not export plaintext values.
