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

function normalizeState(state) {
  if (!state || !state.meta) return state;
  if (state.meta.salt_b64) {
    if (state.meta.schema_version == null) {
      state.meta.schema_version = SCHEMA_VERSION;
    }
    if (!state.meta.kdf_params) {
      state.meta.kdf_params = { ...DEFAULT_KDF_PARAMS };
    }
    return state;
  }
  const meta = state.meta;
  const normalized = {
    meta: {
      schema_version: meta.schema_version ?? SCHEMA_VERSION,
      created_at: meta.created_at || meta.createdAt || nowIso(),
      salt_b64: meta.salt_b64 || meta.saltB64,
      kdf_params: meta.kdf_params || { ...DEFAULT_KDF_PARAMS },
    },
    templates: Array.isArray(state.templates)
      ? state.templates.map((t) => ({
          ...t,
          created_at: t.created_at || t.createdAt,
        }))
      : [],
    records: Array.isArray(state.records)
      ? state.records.map((r) => ({
          ...r,
          template_id: r.template_id || r.templateId,
          cipher_b64: r.cipher_b64 || r.cipherB64,
          nonce_b64: r.nonce_b64 || r.nonceB64,
          created_at: r.created_at || r.createdAt,
        }))
      : [],
  };
  return normalized;
}

export async function initStore(password) {
  await initCrypto();
  let state = loadState();
  state = normalizeState(state);
  if (state) {
    saveState(state);
  }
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
        created_at: nowIso(),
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
          const templateId = remap.get(r.template_id) || r.template_id;
          state.records.push({ ...r, id, template_id: templateId });
        });
      } else {
        throw new Error(`Unknown merge strategy: ${strategy}`);
      }
      saveState(state);
      return state;
    },
  };
}
