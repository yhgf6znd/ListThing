# Phase 3 - Auth Gating

## States
- Onboarding
- Account Select
- Locked
- Unlocked

## UI Rules
- Templates/records sections hidden unless unlocked.
- Export/import section hidden unless unlocked.
- Unlock form is visible in locked state only.
 - Account list is visible in account select state.

## Actions
- Create account → unlock
- Select account → locked
- Unlock → show templates/records
- Lock → clear key + return to locked state
- Switch account → lock + account select
