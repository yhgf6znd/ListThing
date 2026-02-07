# Phase 6 - Re-Key Flow

## Flow
1. User unlocks vault and opens re-key panel.
2. Enter current password + new password.
3. Derive new key + salt, re-encrypt all records.
4. Update `meta` with new salt + KDF params.

## Safety
- Use a transaction; rollback on failure.
- Require confirmation before applying.
- Require the vault to be unlocked before re-key.
