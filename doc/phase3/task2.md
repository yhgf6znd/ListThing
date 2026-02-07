# Phase 3 - Task 2: Auth Gating + UI States

## Goal
Separate “create account” and “unlock” experiences and gate data screens until unlocked.

## Scope
- Locked/unlocked states
- UI gating
- Error handling

## Tasks
1. Split UI into three states: onboarding, locked (unlock), unlocked.
2. Hide templates/records sections when locked.
3. Show clear unlock error messages (wrong password, missing DB).
4. Add explicit “lock” action to clear in-memory key.

## Deliverables
- `doc/phase3/auth-gating.md` with state diagram.

## Acceptance Criteria
- Templates and records are inaccessible until unlock.
- Users can lock the vault without losing data.
