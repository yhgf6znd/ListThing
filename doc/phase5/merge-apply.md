# Phase 5 - Merge Apply

## Apply Strategy
- Wrap merge writes in a transaction.
- Write templates first, then records.
- Apply field-level resolutions when conflicts exist.
- Validate schema version and crypto metadata before applying.

## Error Handling
- Roll back on any failed write.
- Report failures with context for retry.
