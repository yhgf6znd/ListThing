# Phase 1 - Task 6: JSON Export/Import (Dev)

## Goal
Provide JSON export/import for development validation before SQLite integration.

## Scope
- JSON export
- JSON import
- Merge mode selection

## Tasks
1. Export current data model as JSON.
2. Import JSON with merge mode options.
3. Validate schema version on import.
4. Display import results and errors.

## Deliverables
- `doc/phase1/json-io.md` with format specification.

## Acceptance Criteria
- Exported JSON can recreate app state.
- Import errors are handled gracefully.
