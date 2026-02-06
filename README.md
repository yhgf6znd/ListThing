# ListThing

Web-based app for encrypted personal items and accounts tracking. Vue.js UI, Rust/WASM crypto module, and SQLite export path.

## Features (Current)
- Custom templates with arbitrary fields
- Preset templates (Home Inventory, Accounts)
- Encrypted records using password-derived key (AES-GCM)
- JSON export/import with merge strategies
- Placeholder hooks for SQLite-WASM export and conflict handling

## Planned / TODO
- SQLite-WASM backing store (sql.js or SQLite official WASM)
- True SQLite file download / upload
- Field-level merge and conflict resolution UI
- Multi-device collaboration helpers

## Dev Setup
1. Build the Rust/WASM module:

```bash
cd wasm
wasm-pack build --target web --out-dir ../app/public/wasm/pkg
```

2. Run the Vue app:

```bash
cd app
npm install
npm run dev
```

## SQLite Integration Plan
- Load SQLite WASM in `app/src/sqlite.js`.
- Mirror the schema from `app/src/db.js` into SQLite tables.
- Store ciphertext + nonce per record.
- Use `db.export()` from SQLite WASM to generate a `.sqlite` download.

## File Layout
- `app/` Vue UI
- `app/src/crypto.js` crypto bridge (WASM or WebCrypto fallback)
- `app/src/db.js` encrypted storage logic + merge strategies
- `wasm/` Rust/WASM crypto library
