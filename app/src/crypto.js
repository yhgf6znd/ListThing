const encoder = new TextEncoder();
const decoder = new TextDecoder();

let wasmReady = false;
let wasm = null;

export async function initCrypto() {
  if (wasmReady) return;
  try {
    const wasmUrl =
      typeof window !== "undefined" && window.location
        ? `${window.location.origin}/wasm/pkg/listthing_wasm.js`
        : "/wasm/pkg/listthing_wasm.js";
    const mod = await import(/* @vite-ignore */ wasmUrl);
    await mod.default();
    wasm = mod;
    wasmReady = true;
  } catch (err) {
    wasmReady = false;
  }
}

function bufToB64(buf) {
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function b64ToBuf(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export async function deriveKey(password, saltB64) {
  if (wasmReady && wasm?.derive_key_b64) {
    return wasm.derive_key_b64(password, saltB64);
  }

  const salt = b64ToBuf(saltB64);
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: 120000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function encryptPayload(key, payload) {
  if (wasmReady && wasm?.encrypt_json_b64) {
    const result = wasm.encrypt_json_b64(key, JSON.stringify(payload));
    return typeof result === "string" ? JSON.parse(result) : result;
  }

  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const cipherBuf = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: nonce },
    key,
    encoder.encode(JSON.stringify(payload)),
  );
  return {
    cipherB64: bufToB64(cipherBuf),
    nonceB64: bufToB64(nonce),
  };
}

export async function decryptPayload(key, cipherB64, nonceB64) {
  if (wasmReady && wasm?.decrypt_json_b64) {
    return JSON.parse(wasm.decrypt_json_b64(key, cipherB64, nonceB64));
  }

  const cipherBuf = b64ToBuf(cipherB64);
  const nonce = new Uint8Array(b64ToBuf(nonceB64));
  const plainBuf = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: nonce },
    key,
    cipherBuf,
  );
  return JSON.parse(decoder.decode(plainBuf));
}

export function randomSaltB64() {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return bufToB64(salt);
}
