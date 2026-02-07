# Phase 4 - Task 3: Import Options

## Goal
Provide merge options when importing a SQLite file.

## Scope
- Replace/keep/append modes
- UI selection
- Reporting

## Tasks
1. Add merge mode selection in UI.
2. Implement replace, keep-local, keep-imported, append in SQLite store.
3. Report import results (counts, errors).

## Deliverables
- `doc/phase4/import-options.md` with behavior rules.

## Acceptance Criteria
- Each mode behaves deterministically.
- Errors are surfaced to the user.
