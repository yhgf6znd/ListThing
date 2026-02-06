# Phase 1 - Task 4: Password & Key Management

## Goal
Allow users to unlock the vault and derive an encryption key.

## Scope
- Password entry
- Key derivation
- In-memory key handling

## Tasks
1. Build password unlock UI.
2. Implement key derivation using Argon2id (WASM) with PBKDF2 fallback.
3. Store derived key in memory only.
4. Add locked/unlocked UI states.

## Deliverables
- `doc/phase1/key-management.md` with flow diagram.

## Acceptance Criteria
- Records remain inaccessible without unlock.
- Key is never persisted.
