# Phase 3 - Task 1: First-Run Onboarding

## Goal
Provide onboarding for every new account creation (name + password) before unlock.

## Scope
- First-run detection
- Onboarding UI
- Account creation state

## Tasks
1. Provide “Create Account” entry from account selector.
2. Collect account name + password + confirm.
3. Validate confirmation and minimum length.
4. Create account entry with db name.
5. Transition to unlock flow for that account.

## Deliverables
- `doc/phase3/onboarding.md` describing the flow and states.

## Acceptance Criteria
- Onboarding runs for every new account.
- Account entry is created before unlock.
