# Phase 3 - Task 2: Auth Gating + UI States

## Goal
Separate “create account” and “unlock” experiences and gate data screens until unlocked, with account switching.

## Scope
- Locked/unlocked states
- UI gating
- Error handling

## Tasks
1. Split UI into four states: onboarding, account select, locked (unlock), unlocked.
2. Hide templates/records sections when locked.
3. Show clear unlock error messages (wrong password, missing account).
4. Add explicit “lock” action to clear in-memory key.
5. Provide account switcher to lock current account and select another.

## Deliverables
- `doc/phase3/auth-gating.md` with state diagram.

## Acceptance Criteria
- Templates and records are inaccessible until unlock.
- Users can lock the vault without losing data.
- Users can switch accounts without restarting the app.
