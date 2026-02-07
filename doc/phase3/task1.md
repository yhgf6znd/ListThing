# Phase 3 - Task 1: First-Run Onboarding

## Goal
Provide a first-run screen where users create an account and set a password before any unlock flow.

## Scope
- First-run detection
- Onboarding UI
- Account creation state

## Tasks
1. Detect first-run via account index presence.
2. Present onboarding view with account name + password + confirm fields.
3. Validate password confirmation and strength (basic rules).
4. Create account entry and persist account meta (schema_version, created_at, salt_b64, kdf_params).
5. Transition to unlocked state after successful creation.

## Deliverables
- `doc/phase3/onboarding.md` describing the flow and states.

## Acceptance Criteria
- New users can create an account before unlock.
- First-run flow only appears when no accounts exist.
