# Phase 5 - Conflict Rules

## Template Conflicts
- Same template `id` exists in both local and imported data.
- Same template `name` but different fields (case-insensitive match).

## Record Conflicts
- Same record `id` exists in both local and imported data.
- If payloads are available, compare field values to detect per-field conflicts.

## Field Conflicts
- For a record with the same `id`, any field value differs between local and imported payloads.
- For a template with the same `id`, any field definition differs (`label`, `type`).

## Non-Conflicts
- New templates or records with unique IDs are merged without prompting.
- Empty or missing fields are treated as absence, not conflict, unless the other side has a value.
