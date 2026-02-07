# Phase 2 - Task 3: SQLite-backed Store

## Goal
Replace the localStorage store with a SQLite-backed store.

## Scope
- CRUD operations for templates and records
- Meta read/write
- DB initialization and lifecycle

## Tasks
1. Implement a SQLite store interface matching the current store API.
2. Map template/record CRUD to SQL.
3. Ensure encrypted payloads are the only record values persisted.
4. Add in-memory caching where helpful.

## Deliverables
- `doc/phase2/sqlite-store.md` describing the store API and flow.

## Acceptance Criteria
- All Phase 1 flows use the SQLite store without regressions.
- No plaintext record values are stored.
