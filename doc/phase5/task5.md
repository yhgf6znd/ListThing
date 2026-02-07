# Phase 5 - Task 5: Merge Application

## Goal
Apply merge resolutions safely to the SQLite store.

## Scope
- Transactional apply
- Conflict resolution write-back
- Error handling

## Tasks
1. Implement merge application with transactions.
2. Update templates/records based on resolved conflicts.
3. Return a final merge report with applied changes.

## Deliverables
- `doc/phase5/merge-apply.md` detailing apply logic.

## Acceptance Criteria
- Partial failures roll back changes.
- Merge results match the dry-run report.
