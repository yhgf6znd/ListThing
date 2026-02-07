# Phase 2 - Task 1: SQLite WASM Bootstrap

## Goal
Load and initialize the official SQLite WASM build in the browser.

## Scope
- Dynamic import of SQLite WASM bundle
- Initialization helper
- Error handling and status reporting

## Tasks
1. Choose the official SQLite WASM distribution and document its location.
2. Add dynamic import + initialization path.
3. Surface loading failures in the UI.
4. Ensure init runs only once and is cached.
5. Provide a local fetch helper to place `sqlite3.js` and `sqlite3.wasm` in `app/public`.

## Deliverables
- `doc/phase2/sqlite-wasm.md` describing the bootstrap flow.
- `scripts/fetch-sqlite-wasm.sh` to download the official bundle.

## Acceptance Criteria
- SQLite WASM loads in modern browsers.
- Failure paths are visible and non-fatal.
