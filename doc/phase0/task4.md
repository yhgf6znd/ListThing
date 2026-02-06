# Phase 0 - Task 4: Define Merge Strategies & Conflict Rules

## Goal
Specify how imports are merged and how conflicts are detected and resolved.

## Scope
- Import modes
- Conflict rules for templates and records
- User-facing merge behaviors

## Tasks
1. Define merge modes: replace, keep-local, keep-imported, append.
2. Define conflict detection rules for templates and records.
3. Specify field-level conflict resolution strategy (future UI).
4. Define merge log metadata (timestamp, source filename, summary).

## Deliverables
- `doc/phase0/merge-strategy.md` with rules and examples.

## Acceptance Criteria
- Conflicts are well-defined and deterministic.
- Import modes are unambiguous.
