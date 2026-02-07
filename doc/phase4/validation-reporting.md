# Phase 4 - Validation + Reporting

## Validation
- Ensure `meta` table exists and contains `schema_version`.
- Ensure `templates` and `records` tables exist.
- Reject unsupported schema versions with a clear error.

## Reporting
- Show number of templates and records imported.
- Note which merge mode was applied.
- Keep errors visible until dismissed.
