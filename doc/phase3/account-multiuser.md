# Phase 3 - Multi-User Accounts

## Goal
Allow multiple local accounts and switching between them without sharing data or keys.

## Concepts
- Account index: small list of accounts with id, name, created_at, and reference to its DB or namespace.
- Active account: the currently selected account in memory.

## Rules
- Each account has its own meta, templates, and records.
- Switching accounts clears the in-memory key and reloads account state.
- Accounts do not share templates or records unless explicitly exported/imported.

## UI
- Account selector screen when accounts exist but none is unlocked.
- “Switch account” action in the unlocked state.
