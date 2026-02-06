# Phase 1 - Encrypted Payload Flow

## Flow
1. User enters values in a record form.
2. Values are serialized as JSON using `field_id -> value` mapping.
3. Payload is encrypted using AES-GCM with the derived key.
4. Only `cipher_b64` and `nonce_b64` are stored.
5. On view, payload is decrypted in memory and rendered.

## Notes
- Decryption occurs only after unlock.
- No plaintext values are persisted to storage.
