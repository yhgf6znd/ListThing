# Phase 7 - Deployment

## Build Steps
1. Build WASM bundle (`wasm-pack build ...`).
2. Ensure `app/public/sqlite3.js` and `sqlite3.wasm` are present.
3. Run `npm run build` in `app/`.
4. Verify `app/public/wasm/pkg/listthing_wasm.js` exists.

## Hosting
- Serve the `app/dist` folder on a static host.
- Ensure correct MIME types for `.wasm` files.
 - Verify `sqlite3.wasm` and `listthing_wasm_bg.wasm` are accessible.

## Release Checklist
- Tests green (`npm test`).
- Export/import sanity checks.
- Verify onboarding and unlock flows.
