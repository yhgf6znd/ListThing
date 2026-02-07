# Phase 3 - Task 2: Auth Gating + UI States

## Goal
Separate account selection, unlock, and unlocked experiences with clear gating and switching.

## Scope
- Locked/unlocked states
- UI gating
- Error handling

## Tasks
1. Maintain explicit states: account select, locked, unlocked.
2. Gate templates/records behind unlocked state.
3. Provide lock and switch-account actions.
4. Show unlock errors when password/account are invalid.

## Deliverables
- `doc/phase3/auth-gating.md` with state diagram.

## Acceptance Criteria
- Templates and records are inaccessible until unlock.
- Users can lock and switch accounts without restarting.
