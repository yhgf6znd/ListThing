import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../src/sqlite", () => ({
  initSqlite: vi.fn(),
}));

import { initSqlite } from "../src/sqlite";
import { initSqliteStore } from "../src/sqlite-store";

function makeFakeDb(seed, options = {}) {
  const tables = seed || {
    meta: [],
    templates: [],
    records: [],
    merge_log: [],
    audit_log: [],
  };
  const tx = { active: false, committed: false, rolledBack: false };

  const exec = ({ sql, bind = [], rowMode, returnValue }) => {
    const normalized = sql.trim();

    if (normalized.startsWith("BEGIN")) {
      tx.active = true;
      return [];
    }

    if (normalized.startsWith("COMMIT")) {
      tx.active = false;
      tx.committed = true;
      return [];
    }

    if (normalized.startsWith("ROLLBACK")) {
      tx.active = false;
      tx.rolledBack = true;
      return [];
    }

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

    if (
      options.failOnInsert &&
      normalized.startsWith("INSERT INTO templates")
    ) {
      throw new Error("Insert failed");
    }

    if (normalized.startsWith("INSERT INTO templates")) {
      const [id, name, source, created_at, fields_json] = bind;
      tables.templates.push({ id, name, source, created_at, fields_json });
      return [];
    }

    if (normalized.startsWith("UPDATE templates")) {
      const [name, fields_json, id] = bind;
      tables.templates = tables.templates.map((row) =>
        row.id === id ? { ...row, name, fields_json } : row,
      );
      return [];
    }

    if (normalized.startsWith("INSERT INTO records")) {
      const [id, template_id, cipher_b64, nonce_b64, created_at, tags_json] =
        bind;
      tables.records.push({
        id,
        template_id,
        cipher_b64,
        nonce_b64,
        created_at,
        tags_json,
      });
      return [];
    }

    if (normalized.startsWith("UPDATE records")) {
      const [cipher_b64, nonce_b64, id] = bind;
      tables.records = tables.records.map((row) =>
        row.id === id ? { ...row, cipher_b64, nonce_b64 } : row,
      );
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

    if (normalized.startsWith("CREATE TABLE IF NOT EXISTS audit_log")) {
      return [];
    }

    if (normalized.startsWith("INSERT INTO audit_log")) {
      const [id, timestamp, action, entity_type, entity_id, summary] = bind;
      tables.audit_log.push({
        id,
        timestamp,
        action,
        entity_type,
        entity_id,
        summary,
      });
      return [];
    }

    if (normalized.startsWith("SELECT * FROM audit_log")) {
      return [...tables.audit_log];
    }

    if (normalized.startsWith("INSERT INTO merge_log")) {
      const [
        id,
        timestamp,
        mode,
        templates_added,
        records_added,
        conflict_count,
        notes,
      ] = bind;
      tables.merge_log.push({
        id,
        timestamp,
        mode,
        templates_added,
        records_added,
        conflict_count,
        notes,
      });
      return [];
    }

    if (normalized.startsWith("SELECT * FROM merge_log")) {
      return [...tables.merge_log];
    }

    if (normalized.startsWith("SELECT * FROM records WHERE id")) {
      const [id] = bind;
      return tables.records.filter((row) => row.id === id);
    }

    if (rowMode === "object" && returnValue === "resultRows") {
      return [];
    }

    return [];
  };

  const db = {
    exec,
    __state: tables,
    __tx: tx,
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

    const record = await store.addRecord(
      template.id,
      { "field-1": "value" },
      { tags: ["alpha"] },
    );

    expect(store.listTemplates()).toHaveLength(1);
    expect(store.listRecords()).toHaveLength(1);
    expect(record.template_id).toBe(template.id);
    expect(record.cipher_b64).toBeTypeOf("string");
    expect(record.nonce_b64).toBeTypeOf("string");
    expect(record.tags).toEqual(["alpha"]);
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
    await store.addRecord(
      template.id,
      { "field-1": "alpha" },
      { tags: ["tag"] },
    );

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
    const incomingMeta = {
      schema_version: 1,
      created_at: "2024-01-01T00:00:00.000Z",
      salt_b64: "salt",
      kdf_params: JSON.stringify({ algorithm: "PBKDF2" }),
    };
    const incomingTemplates = [
      {
        id: "template-1",
        name: "Imported",
        source: "custom",
        created_at: "2024-01-01T00:00:00.000Z",
        fields_json: JSON.stringify([
          { id: "field-1", label: "Field", type: "text" },
        ]),
      },
    ];
    const incomingRecords = [
      {
        id: "record-1",
        template_id: "template-1",
        cipher_b64: "cipher",
        nonce_b64: "nonce",
        created_at: "2024-01-02T00:00:00.000Z",
      },
    ];
    const sqlite3 = {
      oo1: {
        DB: vi.fn(() => db),
      },
      capi: {
        sqlite3_deserialize: vi.fn((ptr) => {
          ptr.__state.meta = [incomingMeta];
          ptr.__state.templates = [...incomingTemplates];
          ptr.__state.records = [...incomingRecords];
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
    const result = await store.importSqlite(new Uint8Array([1, 2, 3]));

    expect(sqlite3.capi.sqlite3_deserialize).toHaveBeenCalled();
    expect(store.getMeta().schema_version).toBe(1);
    expect(store.listTemplates()).toHaveLength(1);
    expect(store.listRecords()).toHaveLength(1);
    expect(result.report.mode).toBe("replace");
    expect(result.report.templatesAdded).toBe(1);
    expect(result.report.recordsAdded).toBe(1);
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

  it("exposes merge log helpers", async () => {
    const db = makeFakeDb();
    setupSqlite(db);

    const store = await initSqliteStore("password");
    const entry = store.addMergeLog({
      id: "log-1",
      mode: "append",
      templates_added: 1,
      records_added: 2,
      conflict_count: 0,
      notes: "test",
    });
    const logs = store.listMergeLogs();

    expect(entry.id).toBe("log-1");
    expect(logs).toHaveLength(1);
    expect(logs[0].mode).toBe("append");
  });

  it("keeps local data on keep-local strategy", async () => {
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
    const beforeTemplates = store.listTemplates().length;
    const result = await store.importSqlite(new Uint8Array([1]), "keep-local");

    expect(store.listTemplates()).toHaveLength(beforeTemplates);
    expect(result.report.mode).toBe("keep-local");
    expect(result.report.templatesAdded).toBe(0);
  });

  it("appends sqlite data when crypto metadata matches", async () => {
    const db = makeFakeDb();
    const tempDb = makeFakeDb();
    const sqlite3 = {
      oo1: {
        DB: vi.fn(() => db),
      },
      capi: {
        sqlite3_deserialize: vi.fn(),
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
    const existing = store.addTemplate({
      name: "Existing",
      source: "custom",
      fields: [{ id: "field-1", label: "Field", type: "text" }],
    });
    await store.addRecord(
      existing.id,
      { "field-1": "value" },
      { tags: ["tag"] },
    );

    const meta = store.getMeta();
    sqlite3.capi.sqlite3_deserialize.mockImplementation((ptr) => {
      ptr.__state.meta = [
        {
          schema_version: meta.schema_version,
          created_at: meta.created_at,
          salt_b64: meta.salt_b64,
          kdf_params: JSON.stringify(meta.kdf_params),
        },
      ];
      ptr.__state.templates = [
        {
          id: existing.id,
          name: "Imported",
          source: "custom",
          created_at: "2024-01-01T00:00:00.000Z",
          fields_json: JSON.stringify([
            { id: "field-1", label: "Field", type: "text" },
          ]),
        },
      ];
      ptr.__state.records = [
        {
          id: "record-imported",
          template_id: existing.id,
          cipher_b64: "cipher",
          nonce_b64: "nonce",
          created_at: "2024-01-02T00:00:00.000Z",
        },
      ];
      return 0;
    });

    const result = await store.importSqlite(new Uint8Array([1]), "append");

    expect(result.report.mode).toBe("append");
    expect(result.report.templatesAdded).toBe(1);
    expect(result.report.recordsAdded).toBe(1);
    const templateIds = store.listTemplates().map((t) => t.id);
    const recordTemplateIds = store.listRecords().map((r) => r.template_id);
    expect(new Set(templateIds).size).toBe(2);
    expect(recordTemplateIds.every((id) => templateIds.includes(id))).toBe(
      true,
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
    const record = await store.addRecord(
      template.id,
      { "field-1": "value" },
      { tags: ["tag"] },
    );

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

  it("applies merged snapshots inside a transaction", async () => {
    const db = makeFakeDb();
    setupSqlite(db);

    const store = await initSqliteStore("password");
    const snapshot = JSON.parse(store.exportJson());
    snapshot.templates.push({
      id: "new-template",
      name: "New",
      source: "custom",
      created_at: "2024-01-01T00:00:00.000Z",
      fields: [{ id: "field-1", label: "Field", type: "text" }],
    });

    await store.applyMergedSnapshot(snapshot);

    expect(db.__tx.committed).toBe(true);
    expect(store.listTemplates()).toHaveLength(1);
  });

  it("rolls back when merged snapshot fails", async () => {
    const db = makeFakeDb(undefined, { failOnInsert: true });
    setupSqlite(db);

    const store = await initSqliteStore("password");
    const snapshot = JSON.parse(store.exportJson());
    snapshot.templates.push({
      id: "new-template",
      name: "New",
      source: "custom",
      created_at: "2024-01-01T00:00:00.000Z",
      fields: [{ id: "field-1", label: "Field", type: "text" }],
    });

    await expect(store.applyMergedSnapshot(snapshot)).rejects.toThrow(
      /Insert failed/,
    );
    expect(db.__tx.rolledBack).toBe(true);
  });

  it("rekeys vault and updates record ciphertext", async () => {
    const db = makeFakeDb();
    setupSqlite(db);

    const store = await initSqliteStore("password");
    const template = store.addTemplate({
      name: "Alpha",
      source: "custom",
      fields: [{ id: "field-1", label: "Field", type: "text" }],
    });
    const record = await store.addRecord(
      template.id,
      { "field-1": "value" },
      { tags: ["tag"] },
    );
    const before = record.cipher_b64;

    await store.rekeyVault("password", "newpassword1!");

    const updated = store.listRecords().find((r) => r.id === record.id);
    expect(updated.cipher_b64).not.toBe(before);
  });

  it("updates templates and migrates records", async () => {
    const db = makeFakeDb();
    setupSqlite(db);

    const store = await initSqliteStore("password");
    const template = store.addTemplate({
      name: "Alpha",
      source: "custom",
      fields: [
        { id: "field-1", label: "Field 1", type: "text" },
        { id: "field-2", label: "Field 2", type: "text" },
      ],
    });
    const record = await store.addRecord(
      template.id,
      {
        "field-1": "value",
        "field-2": "value2",
      },
      { tags: ["tag"] },
    );

    const update = {
      name: "Alpha Updated",
      fields: [
        { id: "field-1", label: "Field 1", type: "text" },
        { id: "field-3", label: "Field 3", type: "text" },
      ],
    };

    await store.updateTemplateAndMigrate(template.id, update);

    const updatedTemplate = store
      .listTemplates()
      .find((t) => t.id === template.id);
    expect(updatedTemplate.name).toBe("Alpha Updated");

    const updatedRecord = store.listRecords().find((r) => r.id === record.id);
    const decrypted = await store.decryptRecord(updatedRecord);
    expect(decrypted["field-1"]).toBe("value");
    expect(decrypted["field-2"]).toBeUndefined();
    expect(decrypted["field-3"]).toBe("");
  });
});
