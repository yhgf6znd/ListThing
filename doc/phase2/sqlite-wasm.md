# Phase 2 - SQLite WASM Bootstrap

## Overview
Phase 2 uses the official SQLite WASM bundle to replace localStorage with a real database. The module is loaded dynamically so initial page load stays fast.

## Flow
1. Dynamic import the SQLite WASM bundle.
2. Initialize the WASM runtime once and cache the handle.
3. Expose a lightweight helper that returns the initialized instance.
4. Surface initialization errors in the UI but keep the app usable (read-only if needed).

## Notes
- Use the official SQLite WASM distribution.
- Initialization should be idempotent and resilient to reloads.
