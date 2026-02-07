# Phase 2 - CRUD Integration

## Flow Updates
- Template and record mutations call the SQLite store.
- List refreshes read from SQLite after each mutation.
- UI behavior stays consistent with Phase 1.

## UI Considerations
- Show loading indicator while SQLite initializes.
- Block create flows if the DB is unavailable.
