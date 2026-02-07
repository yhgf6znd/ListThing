# Phase 4 - Task 1: SQLite Export (.sqlite)

## Goal
Allow users to export the current SQLite database to a `.sqlite` file.

## Scope
- SQLite file extraction from WASM
- Download flow
- UI placement

## Tasks
1. Add a store method to export SQLite bytes.
2. Create a download flow using a Blob.
3. Provide clear UI entry point under Export/Import.

## Deliverables
- `doc/phase4/sqlite-export.md` with flow details.

## Acceptance Criteria
- Exported file opens in a SQLite viewer.
- Export respects the active account DB.
