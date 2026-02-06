# Phase 1 - Task 5: Encrypted Record Payloads

## Goal
Ensure record values are always encrypted at rest and only decrypted in-memory for display.

## Scope
- Encryption on save
- Decryption on view
- Payload structure validation

## Tasks
1. Serialize record values as `field_id -> value` JSON.
2. Encrypt payload with AES-GCM using derived key.
3. Store only ciphertext + nonce in records.
4. Decrypt on view; never persist plaintext.

## Deliverables
- `doc/phase1/encrypted-payloads.md` describing payload flow.

## Acceptance Criteria
- No plaintext values are stored.
- Decryption only occurs after unlock.
