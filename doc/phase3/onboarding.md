# Phase 3 - Onboarding Flow

## States
- First Run: no accounts exist.
- Account Select: accounts exist, none active.
- Locked: account selected, key not derived.
- Unlocked: key derived and cached in memory.

## Flow
1. First run prompts for account name + password + confirm.
2. Validate password (min length, confirm match).
3. Create account entry + meta row with salt + kdf params.
4. Unlock automatically after creation.

## Error Handling
- Show inline validation for mismatched passwords.
- Surface KDF errors as non-fatal with retry.
