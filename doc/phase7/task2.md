# Phase 7 - Task 2: SQLite Export/Import Integration Tests

## Goal
Add integration coverage for export/import workflows.

## Scope
- JSON export/import
- SQLite export/import (when wasm available)
- Merge mode validation

## Tasks
1. Add integration tests around export/import flows.
2. Verify import modes (replace/keep/append).
3. Ensure schema mismatches raise errors.

## Deliverables
- `doc/phase7/tests-import-export.md` with scenarios.

## Acceptance Criteria
- Critical export/import paths are covered.
- Import errors are reported deterministically.
