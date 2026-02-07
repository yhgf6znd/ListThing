import {
  decryptPayload,
  encryptPayload,
  randomSaltB64,
  deriveKey,
  initCrypto,
} from "./crypto";

const STORAGE_KEY = "listthing_state_v1";
const SCHEMA_VERSION = 1;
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

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function normalizeMeta(meta) {
  if (!meta) return meta;
  if (meta.salt_b64) {
    return {
      schema_version: meta.schema_version ?? SCHEMA_VERSION,
      created_at: meta.created_at ?? meta.createdAt ?? nowIso(),
      salt_b64: meta.salt_b64,
      kdf_params: meta.kdf_params ?? { ...DEFAULT_KDF_PARAMS },
    };
  }
  return {
    schema_version: meta.schema_version ?? SCHEMA_VERSION,
    created_at: meta.created_at ?? meta.createdAt ?? nowIso(),
    salt_b64: meta.saltB64,
    kdf_params: meta.kdf_params ?? { ...DEFAULT_KDF_PARAMS },
  };
}

export async function initStore(password) {
  await initCrypto();
  let state = loadState();
  if (!state) {
    state = {
      meta: {
        schema_version: SCHEMA_VERSION,
        created_at: nowIso(),
        salt_b64: randomSaltB64(),
        kdf_params: { ...DEFAULT_KDF_PARAMS },
      },
      templates: [],
      records: [],
    };
    saveState(state);
  } else {
    state.meta = normalizeMeta(state.meta);
    saveState(state);
  }

  const key = await deriveKey(password, state.meta.salt_b64);

  return {
    getMeta() {
      return state.meta;
    },
    listTemplates() {
      return [...state.templates];
    },
    addTemplate(template) {
      const full = {
        id: uuid(),
        createdAt: nowIso(),
        ...template,
      };
      state.templates.push(full);
      saveState(state);
      return full;
    },
    listRecords() {
      return [...state.records];
    },
    async addRecord(templateId, payload) {
      const { cipherB64, nonceB64 } = await encryptPayload(key, payload);
      const record = {
        id: uuid(),
        template_id: templateId,
        cipher_b64: cipherB64,
        nonce_b64: nonceB64,
        created_at: nowIso(),
      };
      state.records.push(record);
      saveState(state);
      return record;
    },
    async decryptRecord(record) {
      return decryptPayload(key, record.cipher_b64, record.nonce_b64);
    },
    exportJson() {
      return JSON.stringify(state, null, 2);
    },
    importJson(json, strategy = "replace") {
      const incoming = JSON.parse(json);
      if (!incoming?.meta || !incoming?.templates || !incoming?.records) {
        throw new Error("Invalid export format.");
      }
      if (strategy === "replace") {
        state = incoming;
      } else if (strategy === "keep-local") {
        // no-op
      } else if (strategy === "keep-imported") {
        state = incoming;
      } else if (strategy === "append") {
        const existingIds = new Set(state.templates.map((t) => t.id));
        const existingRecordIds = new Set(state.records.map((r) => r.id));
        const remap = new Map();
        incoming.templates.forEach((t) => {
          const id = existingIds.has(t.id) ? uuid() : t.id;
          remap.set(t.id, id);
          state.templates.push({ ...t, id });
        });
        incoming.records.forEach((r) => {
          const id = existingRecordIds.has(r.id) ? uuid() : r.id;
          state.records.push({
            ...r,
            id,
            template_id: remap.get(r.template_id) || r.template_id,
          });
        });
      }
      saveState(state);
      return state;
    },
  };
}
