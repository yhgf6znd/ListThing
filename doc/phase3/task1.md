# Phase 3 - Task 1: First-Run Onboarding

## Goal
Provide an onboarding screen for every new account creation so users set a password before any unlock flow.

## Scope
- First-run detection
- Onboarding UI
- Account creation state

## Tasks
1. Detect when a user chooses “Create Account” from the account selector.
2. Present onboarding view with account name + password + confirm fields.
3. Validate password confirmation and strength (basic rules).
4. Create account entry and persist account meta (schema_version, created_at, salt_b64, kdf_params).
5. Transition to unlocked state after successful creation.

## Deliverables
- `doc/phase3/onboarding.md` describing the flow and states.

## Acceptance Criteria
- New users can create an account before unlock.
- Onboarding is required for every new account creation.
