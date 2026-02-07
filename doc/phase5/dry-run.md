# Phase 5 - Dry Run Report

## Report Shape
- `mode`: merge mode
- `templatesAdded`
- `recordsAdded`
- `templateConflicts`: array of template conflict entries
- `recordConflicts`: array of record conflict entries
- `fieldConflicts`: array of field-level conflicts (template + record fields)

## Expectations
- Dry run does not modify any storage.
- Report counts match the applied merge.
