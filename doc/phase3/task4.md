# Phase 3 - Task 4: Template Access After Login

## Goal
Ensure template creation and visibility are only accessible after unlock.

## Scope
- Template creation UI gating
- Read-only behaviors when locked
 - Account-scoped visibility

## Tasks
1. Hide template creation UI when locked.
2. Provide a locked-state prompt for template access.
3. Ensure template data is only loaded after unlock.
4. Ensure templates shown belong to the active account.

## Deliverables
- `doc/phase3/template-access.md` describing UI behavior.

## Acceptance Criteria
- Templates are not visible before unlock.
- User is prompted to unlock before managing templates.
