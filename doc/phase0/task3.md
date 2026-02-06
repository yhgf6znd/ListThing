# Phase 0 - Task 3: Define Encryption Protocol

## Goal
Define a stable encryption protocol and KDF parameters for consistent cross-device use.

## Scope
- Password-based key derivation
- Cipher and nonce handling
- Metadata format and storage

## Tasks
1. Confirm KDF algorithm (PBKDF2 vs Argon2 availability in WASM).
2. Select KDF parameters (iterations, salt length).
3. Confirm cipher (AES-GCM) and nonce size (12 bytes).
4. Define serialization for cipher and nonce (base64).
5. Define metadata placement (SQLite `meta` table).

## Deliverables
- `doc/phase0/encryption-protocol.md` describing full protocol.

## Acceptance Criteria
- Protocol is deterministic and portable across devices.
- All parameters are recorded in metadata for future compatibility.
