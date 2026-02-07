# Phase 2 - Encryption-at-Rest Audit

## Goal
Verify only ciphertext is stored in SQLite for records.

## Checklist
- Confirm inserts to `records` use `cipher_b64` and `nonce_b64` only.
- Ensure `payload` JSON is never persisted in plaintext.
- Validate template metadata remains plaintext by design.
- Spot-check the DB file with a hex or SQL viewer.

## Known Plaintext
- Template names
- Template field labels and types
- Record timestamps
