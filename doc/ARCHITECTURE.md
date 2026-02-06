# ListThing Architecture Plan

## Purpose
Build a web-based personal items and accounts tracker with a Vue.js UI, Rust/WASM crypto, encrypted SQLite storage, and portable `.sqlite` files for multi-device collaboration. The plan below is phased to reduce risk and keep the system secure and testable.

## Guiding Principles
- Encryption first: plaintext should never be persisted.
- Portable storage: a single `.sqlite` file that can be downloaded and imported.
- Schema flexibility: user-defined templates and fields.
- Offline-first: all functionality works without a server.
- Safe merges: explicit conflict handling and user choice.

## High-Level Architecture
- UI: Vue 3 SPA (`app/`).
- Crypto: Rust/WASM module for PBKDF2 + AES-GCM with WebCrypto fallback (`wasm/`, `app/src/crypto.js`).
- Storage: SQLite running in WASM (sql.js or official SQLite WASM). Encrypted payloads stored as ciphertext.
- Export/import: SQLite file download and upload, with merge tools.

## Phase 0: Architecture & Requirements
1. Define data model for templates, fields, and records.
2. Decide on SQLite WASM distribution (`sql.js` vs official SQLite WASM).
3. Define encryption protocol (salt, KDF params, IV/nonce handling).
4. Define merge strategies (replace, keep-local, keep-imported, append, field-level merge).
5. Threat model review (what’s encrypted, what metadata remains).

## Phase 1: Core UI + Encrypted In-Memory Store (MVP)
1. Vue app scaffolding and layout.
2. Template creation and preset loader.
3. Record creation and display.
4. Password entry + key derivation (PBKDF2 in WASM or WebCrypto fallback).
5. Encrypted record payloads.
6. JSON export/import for development validation.

## Phase 2: SQLite-WASM Integration
1. Load SQLite WASM in the browser (dynamic import and init).
2. Define SQLite schema:
   - `meta` (version, created_at, salt_b64, kdf_params)
   - `templates` (id, name, fields_json, source, created_at)
   - `records` (id, template_id, cipher_b64, nonce_b64, created_at)
3. Replace localStorage store with SQLite backed store.
4. CRUD path for templates and records into SQLite.
5. Ensure ciphertext only is stored in SQLite; no plaintext fields.

## Phase 3: File Export/Import
1. SQLite export to `.sqlite` file (download via blob).
2. Import SQLite file (upload and load into WASM).
3. Validate schema version before import.
4. Provide import options:
   - Replace local DB
   - Keep local
   - Keep imported
   - Append with new IDs

## Phase 4: Merge & Conflict Handling
1. Define conflict detection rules (same template ID, same record ID, same field IDs).
2. Build merge UI to compare records side-by-side.
3. Allow per-field resolution when conflicts exist.
4. Track merge decisions and keep a merge log.
5. Provide “dry run” merge preview.

## Phase 5: UX, Security, and Hardening
1. Add password strength guidance and lock timeout.
2. Add “re-key” flow to change password (re-encrypt all records).
3. Improve template editing (rename fields, migrate records).
4. Add search/filter and tagging.
5. Add audit/logging for local-only changes.

## Phase 6: Testing & Release
1. Unit tests for crypto, KDF, and serialization.
2. Integration tests for SQLite export/import.
3. UX testing on desktop and mobile.
4. Document security limitations and best practices.
5. Prepare deployment instructions.

## Deliverables Per Phase
- Phase 1: working UI, encryption, JSON export/import.
- Phase 2: SQLite storage backend fully functional.
- Phase 3: SQLite file download/upload.
- Phase 4: Merge UI and conflict resolution.
- Phase 5: UX and security improvements.
- Phase 6: Test coverage and release readiness.

## Open Decisions
- SQLite WASM library selection.
- KDF parameters (iterations, salt length, algorithm).
- Merge strategy defaults.
- Schema migration approach for future versions.
