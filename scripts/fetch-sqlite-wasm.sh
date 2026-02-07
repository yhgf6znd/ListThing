#!/usr/bin/env bash
set -euo pipefail

# Downloads the official SQLite WASM snapshot bundle and extracts sqlite3.js/wasm
# into app/public for local development.

ROOT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
TARGET_DIR="$ROOT_DIR/app/public"
TMP_DIR_ROOT="$ROOT_DIR/.tmp"
mkdir -p "$TMP_DIR_ROOT"
TMP_DIR=$(mktemp -d "$TMP_DIR_ROOT/sqlite-wasm-XXXXXX")

# Update this URL when a newer snapshot is desired.
SQLITE_WASM_ZIP_URL="https://sqlite.org/wasm/uv/sqlite-wasm-snapshot-20260109-3520000.zip"

cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

mkdir -p "$TARGET_DIR"

curl -L "$SQLITE_WASM_ZIP_URL" -o "$TMP_DIR/sqlite-wasm.zip"
unzip -q "$TMP_DIR/sqlite-wasm.zip" -d "$TMP_DIR/sqlite-wasm"

# The snapshot zip contains a directory; locate the sqlite3.js and sqlite3.wasm files.
SQLITE_JS=$(find "$TMP_DIR/sqlite-wasm" -maxdepth 3 -type f -name sqlite3.js -print -quit)

if [[ -z "$SQLITE_JS" ]]; then
  echo "Could not locate sqlite3.js in the snapshot bundle." >&2
  exit 1
fi

SQLITE_DIR=$(dirname "$SQLITE_JS")

cp "$SQLITE_DIR/sqlite3.js" "$TARGET_DIR/sqlite3.js"
cp "$SQLITE_DIR/sqlite3.wasm" "$TARGET_DIR/sqlite3.wasm"

echo "SQLite WASM files copied to $TARGET_DIR"
