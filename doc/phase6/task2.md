# Phase 6 - Task 2: Re-Key Flow

## Goal
Allow users to change their vault password and re-encrypt data.

## Scope
- Password change UI
- Re-encryption pipeline
- Failure handling

## Tasks
1. Add UI to capture old/new passwords.
2. Re-encrypt all records with a new key and salt.
3. Update meta table with new KDF params.

## Deliverables
- `doc/phase6/rekey.md` with flow details.

## Acceptance Criteria
- Old password no longer decrypts after re-key.
- Re-key is transactional and safe on failure.
