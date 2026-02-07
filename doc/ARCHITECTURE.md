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
- Crypto: Rust/WASM module for Argon2id (preferred) + PBKDF2 fallback, AES-GCM with 96-bit IVs (`wasm/`, `app/src/crypto.js`).
- Storage: Official SQLite WASM build. Encrypted payloads stored as ciphertext.
- Export/import: SQLite file download and upload, with merge tools.

## Phase 0: Architecture & Requirements
1. Define data model for templates, fields, and records.
2. Choose SQLite WASM distribution (official build).
3. Define encryption protocol (Argon2id + PBKDF2 fallback, AES-GCM 96-bit IVs).
4. Define merge strategies (replace, keep-local, keep-imported, append, field-level merge).
5. Threat model review (what’s encrypted, what metadata remains).

## Phase 1: Core UI + Encrypted In-Memory Store (MVP)
1. Vue app scaffolding and layout.
2. Template creation and preset loader.
3. Record creation and display.
4. Password entry + key derivation (Argon2id in WASM or PBKDF2 fallback).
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

## Phase 3: Onboarding, Multi-User Accounts, Auth Gating, and Category Templates
1. First-run detection and onboarding screen (create account + set password).
2. Persist a minimal account meta record (created_at, schema_version, salt_b64, kdf_params).
3. Support multiple local accounts with a lightweight account index.
4. Allow switching between accounts (lock current, choose another, unlock).
5. Separate “Create Account” and “Unlock” flows with clear state transitions.
6. Gate templates/records UI behind successful unlock.
7. Introduce category presets (e.g., Accounts, Home Inventory, Devices, Memberships).
8. For each category, define default template fields and required field types.
9. Allow users to add new categories by cloning a preset template.
10. Ensure records always reference a template tied to a category.
11. Add empty states that guide users to create a category/template after onboarding.
12. UX copy and validation for password creation (confirm + strength hints).

## Phase 4: File Export/Import
1. SQLite export to `.sqlite` file (download via blob).
2. Import SQLite file (upload and load into WASM).
3. Validate schema version before import.
4. Provide import options:
   - Replace local DB
   - Keep local
   - Keep imported
   - Append with new IDs

## Phase 5: Merge & Conflict Handling
1. Define conflict detection rules (same template ID, same record ID, same field IDs).
2. Build merge UI to compare records side-by-side.
3. Allow per-field resolution when conflicts exist.
4. Track merge decisions and keep a merge log.
5. Provide “dry run” merge preview.

## Phase 6: UX, Security, and Hardening
1. Add password strength guidance and lock timeout.
2. Add “re-key” flow to change password (re-encrypt all records).
3. Improve template editing (rename fields, migrate records).
4. Add search/filter and tagging.
5. Add audit/logging for local-only changes.

## Phase 7: Testing & Release
1. Unit tests for crypto, KDF, and serialization.
2. Integration tests for SQLite export/import.
3. UX testing on desktop and mobile.
4. Document security limitations and best practices.
5. Prepare deployment instructions.

## Deliverables Per Phase
- Phase 1: working UI, encryption, JSON export/import.
- Phase 2: SQLite storage backend fully functional.
- Phase 3: onboarding + auth gating + category templates.
- Phase 4: SQLite file download/upload.
- Phase 5: Merge UI and conflict resolution.
- Phase 6: UX and security improvements.
- Phase 7: Test coverage and release readiness.

## Open Decisions
- Argon2id memory/time profile tuned for browser performance.
- Merge strategy defaults and future CRDT adoption path.
- Schema migration approach for future versions.
