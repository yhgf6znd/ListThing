import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../src/sqlite", () => ({
  initSqlite: vi.fn(),
}));

import { initSqlite } from "../src/sqlite";
import { initSqliteStore } from "../src/sqlite-store";

function makeFakeDb(seed) {
  const tables = seed || {
    meta: [],
    templates: [],
    records: [],
  };

  const exec = ({ sql, bind = [], rowMode, returnValue }) => {
    const normalized = sql.trim();

    if (normalized.startsWith("CREATE TABLE")) {
      return [];
    }

    if (normalized.startsWith("SELECT schema_version")) {
      return tables.meta.length
        ? [
            {
              schema_version: tables.meta[0].schema_version,
              created_at: tables.meta[0].created_at,
              salt_b64: tables.meta[0].salt_b64,
              kdf_params: tables.meta[0].kdf_params,
            },
          ]
        : [];
    }

    if (normalized.startsWith("INSERT INTO meta")) {
      const [schema_version, created_at, salt_b64, kdf_params] = bind;
      tables.meta = [{ schema_version, created_at, salt_b64, kdf_params }];
      return [];
    }

    if (normalized.startsWith("SELECT * FROM templates")) {
      return [...tables.templates];
    }

    if (normalized.startsWith("SELECT * FROM records")) {
      return [...tables.records];
    }

    if (normalized.startsWith("INSERT INTO templates")) {
      const [id, name, source, created_at, fields_json] = bind;
      tables.templates.push({ id, name, source, created_at, fields_json });
      return [];
    }

    if (normalized.startsWith("INSERT INTO records")) {
      const [id, template_id, cipher_b64, nonce_b64, created_at] = bind;
      tables.records.push({
        id,
        template_id,
        cipher_b64,
        nonce_b64,
        created_at,
      });
      return [];
    }

    if (normalized.startsWith("DELETE FROM templates")) {
      tables.templates = [];
      return [];
    }

    if (normalized.startsWith("DELETE FROM records")) {
      tables.records = [];
      return [];
    }

    if (normalized.startsWith("DELETE FROM meta")) {
      tables.meta = [];
      return [];
    }

    if (rowMode === "object" && returnValue === "resultRows") {
      return [];
    }

    return [];
  };

  const db = {
    exec,
    __state: tables,
    close: vi.fn(),
  };
  db.pointer = db;
  return db;
}

function setupSqlite(mockDb) {
  initSqlite.mockResolvedValue({
    oo1: {
      DB: vi.fn(() => mockDb),
    },
  });
}

beforeEach(() => {
  initSqlite.mockReset();
});

describe("sqlite store", () => {
  it("initializes schema and meta when empty", async () => {
    const db = makeFakeDb();
    setupSqlite(db);

    const store = await initSqliteStore("password");
    const meta = store.getMeta();

    expect(meta.schema_version).toBe(1);
    expect(meta.salt_b64).toBeTypeOf("string");
    expect(meta.kdf_params).toBeTruthy();
  });

  it("adds templates and records in sqlite store", async () => {
    const db = makeFakeDb();
    setupSqlite(db);

    const store = await initSqliteStore("password");
    const template = store.addTemplate({
      name: "Test",
      source: "custom",
      fields: [{ id: "field-1", label: "Field", type: "text" }],
    });

    const record = await store.addRecord(template.id, { "field-1": "value" });

    expect(store.listTemplates()).toHaveLength(1);
    expect(store.listRecords()).toHaveLength(1);
    expect(record.template_id).toBe(template.id);
    expect(record.cipher_b64).toBeTypeOf("string");
    expect(record.nonce_b64).toBeTypeOf("string");
  });

  it("imports JSON with replace strategy", async () => {
    const db = makeFakeDb();
    setupSqlite(db);

    const store = await initSqliteStore("password");
    const template = store.addTemplate({
      name: "Alpha",
      source: "custom",
      fields: [{ id: "field-1", label: "Field", type: "text" }],
    });
    await store.addRecord(template.id, { "field-1": "alpha" });

    const snapshot = store.exportJson();

    store.addTemplate({
      name: "Beta",
      source: "custom",
      fields: [{ id: "field-2", label: "Other", type: "text" }],
    });

    store.importJson(snapshot, "replace");

    expect(store.listTemplates()).toHaveLength(1);
    expect(store.listRecords()).toHaveLength(1);
  });

  it("exports sqlite bytes via db export", async () => {
    const db = { ...makeFakeDb(), export: () => new Uint8Array([1, 2, 3]) };
    setupSqlite(db);

    const store = await initSqliteStore("password");
    const bytes = store.exportSqlite();

    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(Array.from(bytes)).toEqual([1, 2, 3]);
  });

  it("exports sqlite bytes via sqlite3_js_db_export fallback", async () => {
    const db = { ...makeFakeDb(), pointer: 1 };
    initSqlite.mockResolvedValue({
      oo1: {
        DB: vi.fn(() => db),
      },
      capi: {
        sqlite3_js_db_export: vi.fn(() => new Uint8Array([4, 5])),
      },
    });

    const store = await initSqliteStore("password");
    const bytes = store.exportSqlite();

    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(Array.from(bytes)).toEqual([4, 5]);
  });

  it("imports sqlite bytes and refreshes state", async () => {
    const db = makeFakeDb();
    const tempDb = makeFakeDb();
    const sqlite3 = {
      oo1: {
        DB: vi.fn(() => db),
      },
      capi: {
        sqlite3_deserialize: vi.fn((ptr) => {
          ptr.__state.meta = [
            {
              schema_version: 1,
              created_at: "2024-01-01T00:00:00.000Z",
              salt_b64: "salt",
              kdf_params: JSON.stringify({ algorithm: "PBKDF2" }),
            },
          ];
          return 0;
        }),
        sqlite3_js_rc_str: vi.fn(() => "SQLITE_OK"),
      },
      wasm: {
        allocFromTypedArray: vi.fn(() => 1),
        dealloc: vi.fn(),
      },
    };

    sqlite3.oo1.DB.mockImplementationOnce(() => db).mockImplementationOnce(
      () => tempDb,
    );
    initSqlite.mockResolvedValue(sqlite3);

    const store = await initSqliteStore("password");
    await store.importSqlite(new Uint8Array([1, 2, 3]));

    expect(sqlite3.capi.sqlite3_deserialize).toHaveBeenCalled();
    expect(store.getMeta().schema_version).toBe(1);
  });

  it("rejects sqlite import with unsupported schema", async () => {
    const db = makeFakeDb();
    const tempDb = makeFakeDb();
    const sqlite3 = {
      oo1: {
        DB: vi.fn(() => db),
      },
      capi: {
        sqlite3_deserialize: vi.fn((ptr) => {
          ptr.__state.meta = [
            {
              schema_version: 99,
              created_at: "2024-01-01T00:00:00.000Z",
              salt_b64: "salt",
              kdf_params: JSON.stringify({ algorithm: "PBKDF2" }),
            },
          ];
          return 0;
        }),
      },
      wasm: {
        allocFromTypedArray: vi.fn(() => 1),
        dealloc: vi.fn(),
      },
    };

    sqlite3.oo1.DB.mockImplementationOnce(() => db).mockImplementationOnce(
      () => tempDb,
    );
    initSqlite.mockResolvedValue(sqlite3);

    const store = await initSqliteStore("password");

    await expect(store.importSqlite(new Uint8Array([9, 9, 9]))).rejects.toThrow(
      /Unsupported schema version/,
    );
  });

  it("appends and remaps ids on conflict", async () => {
    const db = makeFakeDb();
    setupSqlite(db);

    const store = await initSqliteStore("password");
    const template = store.addTemplate({
      name: "Base",
      source: "custom",
      fields: [{ id: "field-1", label: "Field", type: "text" }],
    });
    const record = await store.addRecord(template.id, { "field-1": "value" });

    const incoming = JSON.parse(store.exportJson());
    incoming.templates[0].id = template.id;
    incoming.records[0].id = record.id;
    incoming.records[0].template_id = template.id;

    store.importJson(JSON.stringify(incoming), "append");

    const templates = store.listTemplates();
    const records = store.listRecords();
    expect(templates).toHaveLength(2);
    expect(records).toHaveLength(2);

    const templateIds = new Set(templates.map((t) => t.id));
    const recordIds = new Set(records.map((r) => r.id));

    expect(templateIds.size).toBe(2);
    expect(recordIds.size).toBe(2);
  });

  it("rejects invalid import schema version", async () => {
    const db = makeFakeDb();
    setupSqlite(db);

    const store = await initSqliteStore("password");
    const incoming = JSON.parse(store.exportJson());
    incoming.meta.schema_version = 99;

    expect(() => store.importJson(JSON.stringify(incoming), "replace")).toThrow(
      /Unsupported schema version/,
    );
  });
});
