// sqlite3.js is expected to live in app/public alongside sqlite3.wasm.
const SQLITE_WASM_PATH = "/sqlite3.js";

let initPromise = null;
let sqliteInstance = null;

async function loadSqliteModule() {
  const mod = await import(/* @vite-ignore */ SQLITE_WASM_PATH);
  const initModule = mod?.sqlite3InitModule || mod?.default || mod;
  if (typeof initModule === "function") {
    return initModule({
      print: () => {},
      printErr: () => {},
    });
  }
  return initModule;
}

export async function initSqlite() {
  if (sqliteInstance) return sqliteInstance;
  if (!initPromise) {
    initPromise = loadSqliteModule()
      .then((instance) => {
        sqliteInstance = instance;
        return instance;
      })
      .catch((err) => {
        initPromise = null;
        throw err;
      });
  }
  return initPromise;
}
