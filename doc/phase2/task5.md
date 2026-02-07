# Phase 2 - Task 5: Encryption-at-Rest Guarantees

## Goal
Ensure SQLite persists only encrypted record payloads.

## Scope
- Record payload storage
- Template metadata visibility
- Security verification steps

## Tasks
1. Audit SQL writes to confirm ciphertext-only for records.
2. Document which fields remain plaintext (template names, labels).
3. Add a verification checklist for manual validation.

## Deliverables
- `doc/phase2/encryption-audit.md` with checklist and notes.

## Acceptance Criteria
- Records table stores only `cipher_b64`, `nonce_b64`, and metadata.
- Plaintext values never appear in the DB.
