# Phase 0 - Task 4: Define Merge Strategies & Conflict Rules

## Goal
Specify how imports are merged and how conflicts are detected and resolved.

## Scope
- Import modes
- Conflict rules for templates and records
- User-facing merge behaviors

## Tasks
1. Define V1 merge modes: replace, keep-local, keep-imported, append.
2. Define conflict detection rules for templates and records.
3. Specify V1 append behavior (ID remap + reference fix-up).
4. Document CRDT options (Automerge, Yjs) as future work.
5. Define merge log metadata (timestamp, source filename, summary).

## Deliverables
- `doc/phase0/merge-strategy.md` with rules, pros/cons, and rationale.

## Acceptance Criteria
- Conflicts are well-defined and deterministic.
- Import modes are unambiguous.
