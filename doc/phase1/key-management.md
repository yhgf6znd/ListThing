# Phase 1 - Key Management

## Flow
1. User enters password.
2. Derive key via Argon2id (preferred) or PBKDF2 fallback.
3. Cache derived key in memory only.
4. Encrypt/decrypt records on demand.

## UI
- Locked state: prompt for password.
- Unlocked state: show vault ready indicator.

## Security Notes
- Never persist key material.
- Clear key on refresh or explicit lock.
