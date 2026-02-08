import {
  decryptPayload,
  encryptPayload,
  randomSaltB64,
  deriveKey,
  initCrypto,
} from "./crypto";
import { initSqlite } from "./sqlite";
import {
  SCHEMA_DDL,
  SCHEMA_VERSION,
  META_SELECT_SQL,
  buildMetaInsert,
} from "./sqlite-schema";
import { ensureMergeLogTable, addMergeLog, listMergeLogs } from "./merge-log";
import { ensureAuditLogTable, addAuditLog, listAuditLogs } from "./audit-log";

const DEFAULT_KDF_PARAMS = {
  algorithm: "PBKDF2",
  hash: "SHA-256",
  iterations: 120000,
  salt_bytes: 16,
  key_bytes: 32,
};

function nowIso() {
  return new Date().toISOString();
}

function uuid() {
  return crypto.randomUUID();
}

function exec(db, sql, bind = []) {
  db.exec({ sql, bind });
}

function queryAll(db, sql, bind = []) {
  return (
    db.exec({ sql, bind, rowMode: "object", returnValue: "resultRows" }) || []
  );
}

function queryOne(db, sql, bind = []) {
  return queryAll(db, sql, bind)[0] || null;
}

async function ensureSchema(db) {
  SCHEMA_DDL.forEach((statement) => exec(db, statement));
  const metaRow = queryOne(db, META_SELECT_SQL);
  if (!metaRow) {
    const meta = {
      schema_version: SCHEMA_VERSION,
      created_at: nowIso(),
      salt_b64: randomSaltB64(),
      kdf_params: { ...DEFAULT_KDF_PARAMS },
    };
    const insert = buildMetaInsert(meta);
    exec(db, insert.sql, insert.params);
    return meta;
  }
  return {
    schema_version: metaRow.schema_version,
    created_at: metaRow.created_at,
    salt_b64: metaRow.salt_b64,
    kdf_params: JSON.parse(metaRow.kdf_params),
  };
}

function hydrateMeta(metaRow) {
  if (!metaRow) return null;
  return {
    schema_version: metaRow.schema_version,
    created_at: metaRow.created_at,
    salt_b64: metaRow.salt_b64,
    kdf_params: JSON.parse(metaRow.kdf_params),
  };
}

function hydrateTemplates(rows) {
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    source: row.source,
    created_at: row.created_at,
    fields: JSON.parse(row.fields_json),
  }));
}

function hydrateRecords(rows) {
  return rows.map((row) => ({
    id: row.id,
    template_id: row.template_id,
    cipher_b64: row.cipher_b64,
    nonce_b64: row.nonce_b64,
    created_at: row.created_at,
    tags: row.tags_json ? JSON.parse(row.tags_json) : [],
  }));
}

export async function initSqliteStore(password, options = {}) {
  await initCrypto();
  const sqlite3 = await initSqlite();
  if (!sqlite3?.oo1?.DB) {
    throw new Error("SQLite WASM module is not available.");
  }
  const dbName = options.dbName || "listthing.sqlite";
  const db = new sqlite3.oo1.DB(dbName, "c");
  ensureMergeLogTable(db);
  ensureAuditLogTable(db);

  let meta = await ensureSchema(db);
  let templates = hydrateTemplates(
    queryAll(db, "SELECT * FROM templates ORDER BY created_at"),
  );
  let records = hydrateRecords(
    queryAll(db, "SELECT * FROM records ORDER BY created_at"),
  );

  const passwordValue = password;
  let key = await deriveKey(passwordValue, meta.salt_b64);

  ensureMergeLogTable(db);
  ensureAuditLogTable(db);

  function loadStateFromDb() {
    const metaRow = queryOne(db, META_SELECT_SQL);
    const hydrated = hydrateMeta(metaRow);
    if (!hydrated) {
      throw new Error("Missing meta table in imported database.");
    }
    meta = hydrated;
    templates = hydrateTemplates(
      queryAll(db, "SELECT * FROM templates ORDER BY created_at"),
    );
    records = hydrateRecords(
      queryAll(db, "SELECT * FROM records ORDER BY created_at"),
    );
  }

  function deserializeIntoDb(targetDb, bytes) {
    if (!sqlite3?.capi?.sqlite3_deserialize) {
      throw new Error("SQLite import is not available in this build.");
    }
    if (!sqlite3?.wasm?.allocFromTypedArray || !sqlite3?.wasm?.dealloc) {
      throw new Error("SQLite WASM allocator is unavailable.");
    }
    const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    const pData = sqlite3.wasm.allocFromTypedArray(data);
    const size = data.byteLength;
    const flags = 1 | 2; // SQLITE_DESERIALIZE_FREEONCLOSE | SQLITE_DESERIALIZE_RESIZEABLE
    const rc = sqlite3.capi.sqlite3_deserialize(
      targetDb.pointer,
      "main",
      pData,
      size,
      size,
      flags,
    );
    if (rc) {
      sqlite3.wasm.dealloc(pData);
      const rcLabel = sqlite3.capi.sqlite3_js_rc_str
        ? sqlite3.capi.sqlite3_js_rc_str(rc)
        : `code ${rc}`;
      throw new Error(`SQLite deserialize failed (${rcLabel}).`);
    }
  }

  function validateImportedDb(tempDb) {
    const metaRow = queryOne(tempDb, META_SELECT_SQL);
    const hydrated = hydrateMeta(metaRow);
    if (!hydrated) {
      throw new Error("Imported database is missing meta table.");
    }
    if (hydrated.schema_version !== SCHEMA_VERSION) {
      throw new Error(`Unsupported schema version: ${hydrated.schema_version}`);
    }
    if (!hydrated.salt_b64 || !hydrated.kdf_params) {
      throw new Error("Missing crypto metadata.");
    }
    try {
      queryAll(tempDb, "SELECT * FROM templates ORDER BY created_at");
      queryAll(tempDb, "SELECT * FROM records ORDER BY created_at");
    } catch (err) {
      throw new Error("Imported database is missing required tables.");
    }
    return hydrated;
  }

  return {
    getMeta() {
      return meta;
    },
    getDb() {
      return db;
    },
    listMergeLogs() {
      return listMergeLogs(db);
    },
    addMergeLog(entry) {
      return addMergeLog(db, entry);
    },
    listAuditLogs() {
      return listAuditLogs(db);
    },
    addAuditLog(entry) {
      return addAuditLog(db, entry);
    },
    listTemplates() {
      return [...templates];
    },
    addTemplate(template) {
      const full = {
        id: uuid(),
        created_at: nowIso(),
        ...template,
      };
      exec(
        db,
        "INSERT INTO templates (id, name, source, created_at, fields_json) VALUES (?, ?, ?, ?, ?)",
        [
          full.id,
          full.name,
          full.source,
          full.created_at,
          JSON.stringify(full.fields),
        ],
      );
      templates = [...templates, full];
      addAuditLog(db, {
        action: "create",
        entity_type: "template",
        entity_id: full.id,
        summary: `Created template ${full.name}`,
      });
      return full;
    },
    async updateTemplateAndMigrate(templateId, updates) {
      const existing = templates.find((template) => template.id === templateId);
      if (!existing) {
        throw new Error("Template not found.");
      }
      const nextFields = Array.isArray(updates.fields)
        ? updates.fields
        : existing.fields;
      if (!nextFields.length) {
        throw new Error("Template must have at least one field.");
      }
      const nextTemplate = {
        ...existing,
        name: updates.name || existing.name,
        fields: nextFields,
      };

      exec(db, "BEGIN");
      try {
        exec(
          db,
          "UPDATE templates SET name = ?, fields_json = ? WHERE id = ?",
          [nextTemplate.name, JSON.stringify(nextTemplate.fields), templateId],
        );

        const affectedRecords = records.filter(
          (record) => record.template_id === templateId,
        );
        for (const record of affectedRecords) {
          const payload = await decryptPayload(
            key,
            record.cipher_b64,
            record.nonce_b64,
          );
          const nextPayload = {};
          nextTemplate.fields.forEach((field) => {
            nextPayload[field.id] = payload?.[field.id] ?? "";
          });
          const { cipherB64, nonceB64 } = await encryptPayload(
            key,
            nextPayload,
          );
          exec(
            db,
            "UPDATE records SET cipher_b64 = ?, nonce_b64 = ? WHERE id = ?",
            [cipherB64, nonceB64, record.id],
          );
          record.cipher_b64 = cipherB64;
          record.nonce_b64 = nonceB64;
        }

        exec(db, "COMMIT");
      } catch (err) {
        try {
          exec(db, "ROLLBACK");
        } catch (rollbackErr) {
          // ignore rollback errors
        }
        throw err;
      }

      templates = templates.map((template) =>
        template.id === templateId ? nextTemplate : template,
      );
      records = [...records];
      addAuditLog(db, {
        action: "update",
        entity_type: "template",
        entity_id: templateId,
        summary: `Updated template ${nextTemplate.name}`,
      });
      return {
        template: nextTemplate,
        migrated: records.filter((record) => record.template_id === templateId)
          .length,
      };
    },
    listRecords() {
      return [...records];
    },
    async addRecord(templateId, payload, options = {}) {
      const { cipherB64, nonceB64 } = await encryptPayload(key, payload);
      const tags = Array.isArray(options.tags)
        ? options.tags
            .filter((tag) => tag && tag.trim())
            .map((tag) => tag.trim())
        : [];
      const record = {
        id: uuid(),
        template_id: templateId,
        cipher_b64: cipherB64,
        nonce_b64: nonceB64,
        created_at: nowIso(),
        tags,
      };
      exec(
        db,
        "INSERT INTO records (id, template_id, cipher_b64, nonce_b64, created_at, tags_json) VALUES (?, ?, ?, ?, ?, ?)",
        [
          record.id,
          record.template_id,
          record.cipher_b64,
          record.nonce_b64,
          record.created_at,
          JSON.stringify(tags),
        ],
      );
      records = [...records, record];
      addAuditLog(db, {
        action: "create",
        entity_type: "record",
        entity_id: record.id,
        summary: `Created record for template ${templateId}`,
      });
      return record;
    },
    async decryptRecord(record) {
      return decryptPayload(key, record.cipher_b64, record.nonce_b64);
    },
    async rekeyVault(oldPassword, newPassword) {
      if (!newPassword || newPassword.length < 8) {
        throw new Error("New password must be at least 8 characters.");
      }
      const oldKey = await deriveKey(oldPassword, meta.salt_b64);
      const newSalt = randomSaltB64();
      const newMeta = {
        ...meta,
        salt_b64: newSalt,
        kdf_params: { ...DEFAULT_KDF_PARAMS },
      };
      const newKey = await deriveKey(newPassword, newSalt);

      exec(db, "BEGIN");
      try {
        for (const record of records) {
          const payload = await decryptPayload(
            oldKey,
            record.cipher_b64,
            record.nonce_b64,
          );
          const { cipherB64, nonceB64 } = await encryptPayload(newKey, payload);
          exec(
            db,
            "UPDATE records SET cipher_b64 = ?, nonce_b64 = ? WHERE id = ?",
            [cipherB64, nonceB64, record.id],
          );
        }
        exec(db, "DELETE FROM meta");
        const insert = buildMetaInsert(newMeta);
        exec(db, insert.sql, insert.params);
        exec(db, "COMMIT");
      } catch (err) {
        try {
          exec(db, "ROLLBACK");
        } catch (rollbackErr) {
          // ignore rollback errors
        }
        throw err;
      }

      meta = newMeta;
      key = newKey;
      records = records.map((record) => {
        const updated = queryOne(db, "SELECT * FROM records WHERE id = ?", [
          record.id,
        ]);
        if (!updated) return record;
        return {
          ...record,
          cipher_b64: updated.cipher_b64,
          nonce_b64: updated.nonce_b64,
        };
      });
      return { meta, records };
    },
    exportJson() {
      return JSON.stringify({ meta, templates, records }, null, 2);
    },
    exportSqlite() {
      let byteArray = null;
      if (typeof db.export === "function") {
        const exported = db.export();
        if (exported instanceof Uint8Array) {
          byteArray = exported;
        } else if (exported?.byteArray instanceof Uint8Array) {
          byteArray = exported.byteArray;
        }
      }
      if (!byteArray && sqlite3?.capi?.sqlite3_js_db_export) {
        const exported = sqlite3.capi.sqlite3_js_db_export(db.pointer);
        if (exported) {
          byteArray =
            exported instanceof Uint8Array
              ? exported
              : new Uint8Array(exported);
        }
      }
      if (!byteArray) {
        throw new Error("SQLite export is not available in this build.");
      }
      return new Uint8Array(byteArray);
    },
    importJson(json, strategy = "replace") {
      const incoming = JSON.parse(json);
      if (
        !incoming?.meta ||
        !Array.isArray(incoming.templates) ||
        !Array.isArray(incoming.records)
      ) {
        throw new Error("Invalid export format.");
      }
      if (incoming.meta.schema_version !== SCHEMA_VERSION) {
        throw new Error(
          `Unsupported schema version: ${incoming.meta.schema_version}`,
        );
      }
      if (!incoming.meta.salt_b64 || !incoming.meta.kdf_params) {
        throw new Error("Missing crypto metadata.");
      }

      if (strategy === "replace" || strategy === "keep-imported") {
        exec(db, "DELETE FROM templates");
        exec(db, "DELETE FROM records");
        exec(db, "DELETE FROM meta");
        const insert = buildMetaInsert(incoming.meta);
        exec(db, insert.sql, insert.params);
        incoming.templates.forEach((t) => {
          exec(
            db,
            "INSERT INTO templates (id, name, source, created_at, fields_json) VALUES (?, ?, ?, ?, ?)",
            [t.id, t.name, t.source, t.created_at, JSON.stringify(t.fields)],
          );
        });
        incoming.records.forEach((r) => {
          exec(
            db,
            "INSERT INTO records (id, template_id, cipher_b64, nonce_b64, created_at, tags_json) VALUES (?, ?, ?, ?, ?, ?)",
            [
              r.id,
              r.template_id,
              r.cipher_b64,
              r.nonce_b64,
              r.created_at,
              JSON.stringify(r.tags || []),
            ],
          );
        });
        meta = incoming.meta;
        templates = incoming.templates;
        records = incoming.records;
      } else if (strategy === "keep-local") {
        // no-op
      } else if (strategy === "append") {
        const existingIds = new Set(templates.map((t) => t.id));
        const existingRecordIds = new Set(records.map((r) => r.id));
        const remap = new Map();
        incoming.templates.forEach((t) => {
          const id = existingIds.has(t.id) ? uuid() : t.id;
          remap.set(t.id, id);
          const full = { ...t, id };
          exec(
            db,
            "INSERT INTO templates (id, name, source, created_at, fields_json) VALUES (?, ?, ?, ?, ?)",
            [
              full.id,
              full.name,
              full.source,
              full.created_at,
              JSON.stringify(full.fields),
            ],
          );
          templates = [...templates, full];
        });
        incoming.records.forEach((r) => {
          const id = existingRecordIds.has(r.id) ? uuid() : r.id;
          const templateId = remap.get(r.template_id) || r.template_id;
          const record = { ...r, id, template_id: templateId };
          exec(
            db,
            "INSERT INTO records (id, template_id, cipher_b64, nonce_b64, created_at, tags_json) VALUES (?, ?, ?, ?, ?, ?)",
            [
              record.id,
              record.template_id,
              record.cipher_b64,
              record.nonce_b64,
              record.created_at,
              JSON.stringify(record.tags || []),
            ],
          );
          records = [...records, record];
        });
      } else {
        throw new Error(`Unknown merge strategy: ${strategy}`);
      }

      return { meta, templates, records };
    },
    async applyMergedSnapshot(snapshot) {
      if (
        !snapshot?.meta ||
        !Array.isArray(snapshot.templates) ||
        !Array.isArray(snapshot.records)
      ) {
        throw new Error("Invalid merge snapshot.");
      }
      if (snapshot.meta.schema_version !== SCHEMA_VERSION) {
        throw new Error(
          `Unsupported schema version: ${snapshot.meta.schema_version}`,
        );
      }
      if (!snapshot.meta.salt_b64 || !snapshot.meta.kdf_params) {
        throw new Error("Missing crypto metadata.");
      }

      exec(db, "BEGIN");
      try {
        exec(db, "DELETE FROM templates");
        exec(db, "DELETE FROM records");
        exec(db, "DELETE FROM meta");
        const insert = buildMetaInsert(snapshot.meta);
        exec(db, insert.sql, insert.params);
        snapshot.templates.forEach((t) => {
          exec(
            db,
            "INSERT INTO templates (id, name, source, created_at, fields_json) VALUES (?, ?, ?, ?, ?)",
            [t.id, t.name, t.source, t.created_at, JSON.stringify(t.fields)],
          );
        });
        snapshot.records.forEach((r) => {
          exec(
            db,
            "INSERT INTO records (id, template_id, cipher_b64, nonce_b64, created_at, tags_json) VALUES (?, ?, ?, ?, ?, ?)",
            [
              r.id,
              r.template_id,
              r.cipher_b64,
              r.nonce_b64,
              r.created_at,
              JSON.stringify(r.tags || []),
            ],
          );
        });
        exec(db, "COMMIT");
      } catch (err) {
        try {
          exec(db, "ROLLBACK");
        } catch (rollbackErr) {
          // ignore rollback errors
        }
        throw err;
      }

      meta = snapshot.meta;
      templates = snapshot.templates;
      records = snapshot.records;
      key = await deriveKey(passwordValue, meta.salt_b64);
      return { meta, templates, records };
    },
    async importSqlite(bytes, strategy = "replace") {
      const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      const tempDb = new sqlite3.oo1.DB(":memory:", "c");
      let incomingMeta = null;
      let incomingTemplates = [];
      let incomingRecords = [];
      try {
        deserializeIntoDb(tempDb, data);
        incomingMeta = validateImportedDb(tempDb);
        incomingTemplates = hydrateTemplates(
          queryAll(tempDb, "SELECT * FROM templates ORDER BY created_at"),
        );
        incomingRecords = hydrateRecords(
          queryAll(tempDb, "SELECT * FROM records ORDER BY created_at"),
        );

        if (strategy === "keep-local") {
          return {
            meta,
            templates,
            records,
            report: {
              mode: "keep-local",
              templatesAdded: 0,
              recordsAdded: 0,
            },
          };
        }

        if (strategy === "append") {
          const metaMatch =
            incomingMeta.salt_b64 === meta.salt_b64 &&
            JSON.stringify(incomingMeta.kdf_params) ===
              JSON.stringify(meta.kdf_params);
          if (!metaMatch) {
            throw new Error(
              "Append requires matching crypto metadata in the imported vault.",
            );
          }
          const existingTemplateIds = new Set(templates.map((t) => t.id));
          const existingRecordIds = new Set(records.map((r) => r.id));
          const remap = new Map();
          let templatesAdded = 0;
          let recordsAdded = 0;

          incomingTemplates.forEach((t) => {
            const id = existingTemplateIds.has(t.id) ? uuid() : t.id;
            remap.set(t.id, id);
            const full = { ...t, id };
            exec(
              db,
              "INSERT INTO templates (id, name, source, created_at, fields_json) VALUES (?, ?, ?, ?, ?)",
              [
                full.id,
                full.name,
                full.source,
                full.created_at,
                JSON.stringify(full.fields),
              ],
            );
            templates = [...templates, full];
            templatesAdded += 1;
          });

          incomingRecords.forEach((r) => {
            const id = existingRecordIds.has(r.id) ? uuid() : r.id;
            const templateId = remap.get(r.template_id) || r.template_id;
            const record = { ...r, id, template_id: templateId };
            exec(
              db,
              "INSERT INTO records (id, template_id, cipher_b64, nonce_b64, created_at, tags_json) VALUES (?, ?, ?, ?, ?, ?)",
              [
                record.id,
                record.template_id,
                record.cipher_b64,
                record.nonce_b64,
                record.created_at,
                JSON.stringify(record.tags || []),
              ],
            );
            records = [...records, record];
            recordsAdded += 1;
          });

          return {
            meta,
            templates,
            records,
            report: {
              mode: "append",
              templatesAdded,
              recordsAdded,
            },
          };
        }

        if (strategy !== "replace" && strategy !== "keep-imported") {
          throw new Error(`Unknown merge strategy: ${strategy}`);
        }
      } finally {
        if (typeof tempDb.close === "function") {
          tempDb.close();
        }
      }

      deserializeIntoDb(db, data);
      loadStateFromDb();
      key = await deriveKey(passwordValue, meta.salt_b64);
      return {
        meta,
        templates,
        records,
        report: {
          mode: strategy,
          templatesAdded: templates.length,
          recordsAdded: records.length,
        },
      };
    },
  };
}
