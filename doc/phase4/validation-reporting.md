# Phase 4 - Validation + Reporting

## Validation
- Ensure `meta` table exists and contains `schema_version`.
- Ensure `templates` and `records` tables exist.
- Reject unsupported schema versions with a clear error.
- For append, require matching `salt_b64` and `kdf_params`.

## Reporting
- Show number of templates and records imported.
- Note which merge mode was applied.
- Keep errors visible until dismissed.
- Include the active account name in import/export messages.
