# Phase 4 - SQLite Import

## Flow
1. User uploads a `.sqlite` file.
2. Validate schema_version in `meta`.
3. Apply selected merge mode.
4. Refresh UI with imported data.

## Error Handling
- Missing schema or unsupported version → show error.
