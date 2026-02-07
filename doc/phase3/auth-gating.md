# Phase 3 - Auth Gating

## States
- Onboarding
- Locked
- Unlocked

## UI Rules
- Templates/records sections hidden unless unlocked.
- Export/import section hidden unless unlocked.
- Unlock form is visible in locked state only.

## Actions
- Create account → unlock
- Unlock → show templates/records
- Lock → clear key + return to locked state
