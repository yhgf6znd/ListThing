# Phase 5 - Merge Log

## Schema
- `id`
- `timestamp`
- `mode`
- `templatesAdded`
- `recordsAdded`
- `conflictCount`
- `notes`

## Storage
- Prefer SQLite table `merge_log`.
- Fallback to local storage if SQLite is unavailable.

## UI
- Simple list view with timestamps and counts.
