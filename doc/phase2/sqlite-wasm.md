# Phase 2 - SQLite WASM Bootstrap

## Overview
Phase 2 uses the official SQLite WASM bundle to replace localStorage with a real database. The module is loaded dynamically so initial page load stays fast.

## Flow
1. Download the official SQLite WASM bundle and place `sqlite3.js` + `sqlite3.wasm` in `app/public`.
2. Dynamic import `sqlite3.js` from `/sqlite3.js`.
3. Initialize the WASM runtime once and cache the handle.
4. Expose a lightweight helper that returns the initialized instance.
5. Surface initialization errors in the UI but keep the app usable (read-only if needed).

## Notes
- Use the official SQLite WASM distribution.
- `sqlite3.js` expects `sqlite3.wasm` to live alongside it in the same folder.
- Initialization should be idempotent and resilient to reloads.

## Local Setup (Bundle Fetch)
Use the helper script to download the latest official snapshot and copy assets:

```bash
scripts/fetch-sqlite-wasm.sh
```

This script downloads the SQLite WASM snapshot zip from the official SQLite site, then extracts
`sqlite3.js` and `sqlite3.wasm` into `app/public`. Update the URL in the script when a newer
snapshot is desired. citeturn0open0turn0search2
