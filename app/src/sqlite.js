// sqlite3.js is expected to live in app/public alongside sqlite3.wasm.
const SQLITE_WASM_PATH = "/sqlite3.js";

let initPromise = null;
let sqliteInstance = null;

function loadSqliteScript() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("SQLite loader requires a browser environment."));
      return;
    }
    if (window.sqlite3InitModule) {
      resolve(window.sqlite3InitModule);
      return;
    }
    const existing = document.querySelector(`script[data-sqlite-wasm="true"]`);
    if (existing) {
      existing.addEventListener("load", () =>
        resolve(window.sqlite3InitModule),
      );
      existing.addEventListener("error", () =>
        reject(new Error("Failed to load sqlite3.js")),
      );
      return;
    }
    const script = document.createElement("script");
    script.src = SQLITE_WASM_PATH;
    script.async = true;
    script.dataset.sqliteWasm = "true";
    script.addEventListener("load", () => resolve(window.sqlite3InitModule));
    script.addEventListener("error", () =>
      reject(new Error("Failed to load sqlite3.js")),
    );
    document.head.appendChild(script);
  });
}

export async function initSqlite() {
  if (sqliteInstance) return sqliteInstance;
  if (!initPromise) {
    initPromise = loadSqliteScript()
      .then((initModule) => {
        if (typeof initModule !== "function") {
          throw new Error("sqlite3InitModule is not available.");
        }
        return initModule({
          print: () => {},
          printErr: () => {},
        });
      })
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
