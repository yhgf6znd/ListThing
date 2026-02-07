# Phase 4 - Task 2: SQLite Import

## Goal
Allow users to import a `.sqlite` file into the WASM DB.

## Scope
- File upload
- Validation
- Load into SQLite WASM

## Tasks
1. Add a store method to import SQLite bytes.
2. Validate schema version before import.
3. Provide clear UI entry point and error handling.

## Deliverables
- `doc/phase4/sqlite-import.md` with flow details.

## Acceptance Criteria
- Valid `.sqlite` file loads successfully.
- Schema mismatch triggers a clear error.
