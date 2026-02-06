# Phase 0 - SQLite WASM Choice

## Decision
Use the official SQLite WASM build.

## Rationale
- First-party support and ongoing maintenance by SQLite authors.
- Strong compatibility with upstream SQLite features.
- Clear path for exporting a `.sqlite` file with `sqlite3` wasm APIs.
- Avoids dependency on third-party emulation layers.

## Constraints
- Requires bundling the official WASM artifacts with the app.
- Integration work needed to handle initialization in Vite.

## Integration Notes
- Load WASM module at runtime via dynamic import or fetch + `initSqlite` wrapper.
- Use `sqlite3` in-memory database with file export to a byte array.
- Provide download via Blob and `<a download>`.
