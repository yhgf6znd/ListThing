# Phase 0 - Threat Model (V1)

## Scope
ListThing is a local-first, browser-based app with encrypted records stored in SQLite. The threat model focuses on local device risks, file sharing risks, and browser storage risks.

## Assets to Protect
- Record payloads (encrypted).
- User password (never stored).
- Derived encryption key (in memory only).

## Non-Goals (V1)
- Defending against a fully compromised host OS.
- Real-time collaborative multi-writer sync.
- HSM-backed key storage.

## Trust Boundaries
- Browser runtime (trusted but can be compromised by extensions or malware).
- Local file system (untrusted for confidentiality once exported).
- User-managed password (critical for confidentiality).

## Data Classification
- **Encrypted at rest:** record values.
- **Plaintext metadata:** template names, field labels, timestamps, schema version, KDF parameters.

## Threats and Mitigations

### 1) Weak or reused passwords
- **Risk:** Offline brute-force of exported SQLite file.
- **Mitigations:**
  - Argon2id preferred (WASM), PBKDF2 fallback.
  - Provide password strength guidance.
  - Option to re-key later (Phase 5).

### 2) Browser storage leakage
- **Risk:** Local data accessible to other local users or malware.
- **Mitigations:**
  - Encrypt all record payloads.
  - Avoid storing plaintext values outside memory.

### 3) Malicious browser extensions
- **Risk:** Extensions could read DOM or memory.
- **Mitigations:**
  - Warn users about extensions in security notes.
  - Encourage dedicated browser profile.

### 4) Exported file compromise
- **Risk:** Shared `.sqlite` file is copied or leaked.
- **Mitigations:**
  - Encryption at rest with strong KDF parameters.
  - Clear user guidance on file sharing.

### 5) Nonce reuse / crypto misuse
- **Risk:** AES-GCM security breaks if IV/nonce reused with same key.
- **Mitigations:**
  - Random 96-bit nonce per record.
  - Strictly avoid deterministic nonces.

### 6) Metadata leakage
- **Risk:** Template names and timestamps reveal categories.
- **Mitigations:**
  - Document leakage in security notes.
  - Optional future mode to encrypt template names.

## Residual Risks
- Compromised device or malicious extension can access data during use.
- Weak passwords reduce security even with strong KDFs.

## Security Guidance (User-Facing)
- Use a strong, unique password.
- Avoid using ListThing in an untrusted browser profile.
- Treat exported `.sqlite` files as sensitive.

## Future Improvements
- Field-level metadata encryption.
- Re-key workflow for password rotation.
- Optional key file or hardware-backed storage.
