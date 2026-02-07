# Phase 3 - Onboarding Flow

## States
- First Run: no meta row exists.
- Locked: meta exists, key not derived.
- Unlocked: key derived and cached in memory.

## Flow
1. First run prompts for password + confirm.
2. Validate password (min length, confirm match).
3. Create meta row with salt + kdf params.
4. Unlock automatically after creation.

## Error Handling
- Show inline validation for mismatched passwords.
- Surface KDF errors as non-fatal with retry.
