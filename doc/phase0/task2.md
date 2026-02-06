# Phase 0 - Task 2: Select SQLite WASM Distribution

## Goal
Choose the SQLite WASM runtime that best fits browser support, licensing, and file export needs.

## Scope
- Evaluate `sql.js` vs official SQLite WASM build.
- Determine bundling, loading, and performance characteristics.

## Tasks
1. Compare features: file export/import APIs, WASM size, performance.
2. Review licensing and redistribution requirements.
3. Verify Vite + Vue compatibility and bundling approach.
4. Decide on initialization flow for the chosen distribution.

## Deliverables
- `doc/phase0/sqlite-choice.md` with final selection and rationale.

## Acceptance Criteria
- Clear selection made with documented tradeoffs.
- Integration plan includes loader strategy and file export approach.
