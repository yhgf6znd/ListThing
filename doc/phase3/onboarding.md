# Phase 3 - Onboarding Flow

## States
- Account Select: accounts exist or none exist, none active.
- Onboarding: user chose “Create Account”.
- Locked: account selected, key not derived.
- Unlocked: key derived and cached in memory.

## Flow
1. User selects “Create Account” from the account selector.
2. Validate password (min length, confirm match).
3. Create account entry + meta row with salt + kdf params.
4. Unlock automatically after creation.

## Error Handling
- Show inline validation for mismatched passwords.
- Surface KDF errors as non-fatal with retry.
