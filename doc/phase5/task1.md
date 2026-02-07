# Phase 5 - Task 1: Conflict Detection Rules

## Goal
Define deterministic rules for detecting conflicts between local and imported data.

## Scope
- Template ID collisions
- Record ID collisions
- Field-level differences

## Tasks
1. Define conflict conditions (template, record, field).
2. Specify matching keys (template_id, record_id, field_id).
3. Provide utility to compute conflict sets.

## Deliverables
- `doc/phase5/conflict-rules.md` with detection rules.

## Acceptance Criteria
- Conflicts are detected consistently for the same inputs.
- Non-conflicting data merges without prompts.
