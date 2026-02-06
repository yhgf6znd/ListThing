# Phase 0 - Task 3: Define Encryption Protocol

## Goal
Define a stable encryption protocol and KDF parameters for consistent cross-device use.

## Scope
- Password-based key derivation
- Cipher and nonce handling
- Metadata format and storage

## Tasks
1. Select KDF algorithms: Argon2id (WASM) with PBKDF2-SHA-256 fallback.
2. Define KDF parameters and record them in metadata.
3. Confirm cipher (AES-GCM) and nonce size (96-bit).
4. Define serialization for cipher and nonce (base64).
5. Define metadata placement (SQLite `meta` table).

## Deliverables
- `doc/phase0/encryption-protocol.md` describing full protocol, pros/cons, and rationale.

## Acceptance Criteria
- Protocol is deterministic and portable across devices.
- All parameters are recorded in metadata for future compatibility.
