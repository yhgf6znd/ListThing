# Phase 0 - Task 1: Define Data Model

## Goal
Define the canonical data model for templates, fields, and records with versioning and future migration support.

## Scope
- Templates and fields
- Records and encrypted payload structure
- Metadata and schema versioning

## Inputs
- `doc/ARCHITECTURE.md` Phase 0
- UI requirements (custom fields + presets)

## Tasks
1. Specify `Template` structure (id, name, fields, source, created_at).
2. Specify `Field` structure (id, label, type, required?, options?).
3. Specify `Record` structure (id, template_id, cipher_b64, nonce_b64, created_at).
4. Specify `Meta` structure (schema_version, created_at, salt_b64, kdf_params).
5. Decide on field types supported in V1 (text, number, date, secret).
6. Define payload JSON mapping (field label -> value vs field id -> value).

## Deliverables
- `doc/phase0/data-model.md` with definitive structures and JSON examples.

## Acceptance Criteria
- All entities have unique IDs and timestamps.
- Record payload does not store plaintext schema names outside the encrypted blob.
- Model supports future migrations with versioning.
