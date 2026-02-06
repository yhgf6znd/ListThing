# Phase 0 - Encryption Protocol (V1)

## Summary
We will use AES-GCM for authenticated encryption with a 96-bit IV (nonce), and a 128-bit authentication tag. Keys are derived from the user password using Argon2id when available (WASM), with PBKDF2-SHA-256 as the fallback for environments limited to WebCrypto.

## References (Popular/Authoritative)
- OWASP Password Storage Cheat Sheet (Argon2id recommended, scrypt/PBKDF2 fallbacks): https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- MDN Web Crypto AES-GCM parameters (96-bit IV, tag length options): https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams
- NIST update notice for SP 800-38D (discourages short tags under 96 bits): https://csrc.nist.gov/News/2024/nist-to-revise-sp-80038d-gcm-and-gmac-modes
- MDN Web Crypto PBKDF2 parameters (PBKDF2 availability in browsers): https://developer.mozilla.org/en-US/docs/Web/API/Pbkdf2Params

## Protocol Details

### KDF (Password -> Key)
- Primary: Argon2id (WASM).
- Fallback: PBKDF2-HMAC-SHA-256 via WebCrypto.
- Salt: 16 bytes, random per database.
- Derived key size: 32 bytes (AES-256).

**Why Argon2id?**
- Pros:
  - Recommended by OWASP as a first-choice password hashing/KDF algorithm.
  - Memory-hard, stronger against GPU/ASIC attacks than PBKDF2.
- Cons:
  - Requires WASM implementation and memory tuning for browsers.

**Why PBKDF2 fallback?**
- Pros:
  - Built into WebCrypto and widely supported in browsers.
  - Simple to integrate and compatible with a wide range of environments.
- Cons:
  - Less resistant to GPU/ASIC attacks than memory-hard KDFs.

### Encryption
- Algorithm: AES-GCM.
- IV (nonce): 96-bit random per record; never reuse IV with same key.
- Tag length: 128 bits (default in WebCrypto and aligns with NIST guidance to avoid short tags < 96 bits).
- Additional authenticated data (AAD): not used in V1.

### Storage Fields
- `cipher_b64`: base64 ciphertext + tag produced by AES-GCM.
- `nonce_b64`: base64 IV.
- `salt_b64`: base64 salt in `meta`.
- `kdf_params`: JSON in `meta` capturing algorithm + parameters.

## Decision
**Use Argon2id where WASM is available, and PBKDF2-SHA-256 as a guaranteed fallback.** This provides strong security for modern browsers while retaining compatibility everywhere WebCrypto is present.

## Open Parameters (To finalize in Phase 1/2)
- Argon2id memory/time profile tuned for browser performance vs security.
- PBKDF2 iteration count tuned to ~100-250ms on target devices.
