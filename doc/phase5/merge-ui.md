# Phase 5 - Merge UI

## Flow
1. User selects merge mode and runs a dry run on JSON import.
2. Conflicts are shown in a list (template/record/field).
3. User selects local/imported values per conflict.
4. Apply merge when all conflicts are resolved.

## UI States
- Loading
- Dry-run ready
- Conflicts unresolved
- Conflicts resolved
- Merge applied

## Notes
- Provide side-by-side view for record field values.
- Allow bulk resolve by choosing local/imported defaults.
- JSON merge requires matching crypto metadata.
