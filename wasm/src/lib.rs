use aes_gcm::{Aes256Gcm, Key, Nonce};
use aes_gcm::aead::{Aead, KeyInit, OsRng};
use base64::{engine::general_purpose, Engine};
use pbkdf2::pbkdf2_hmac;
use sha2::Sha256;
use wasm_bindgen::prelude::*;

const PBKDF2_ITERS: u32 = 120_000;
const KEY_LEN: usize = 32;

fn derive_key_bytes(password: &str, salt_b64: &str) -> [u8; KEY_LEN] {
    let salt = general_purpose::STANDARD.decode(salt_b64).unwrap_or_default();
    let mut key = [0u8; KEY_LEN];
    pbkdf2_hmac::<Sha256>(password.as_bytes(), &salt, PBKDF2_ITERS, &mut key);
    key
}

#[wasm_bindgen]
pub fn derive_key_b64(password: &str, salt_b64: &str) -> String {
    let key = derive_key_bytes(password, salt_b64);
    general_purpose::STANDARD.encode(key)
}

#[wasm_bindgen]
pub fn encrypt_json_b64(key_b64: &str, json: &str) -> String {
    let key_bytes = general_purpose::STANDARD.decode(key_b64).unwrap_or_default();
    let key = Key::<Aes256Gcm>::from_slice(&key_bytes);
    let cipher = Aes256Gcm::new(key);

    let mut nonce_bytes = [0u8; 12];
    getrandom::getrandom(&mut nonce_bytes).unwrap();
    let nonce = Nonce::from_slice(&nonce_bytes);

    let ciphertext = cipher.encrypt(nonce, json.as_bytes()).unwrap_or_default();

    let output = serde_json::json!({
        "cipherB64": general_purpose::STANDARD.encode(ciphertext),
        "nonceB64": general_purpose::STANDARD.encode(nonce_bytes)
    });
    output.to_string()
}

#[wasm_bindgen]
pub fn decrypt_json_b64(key_b64: &str, cipher_b64: &str, nonce_b64: &str) -> String {
    let key_bytes = general_purpose::STANDARD.decode(key_b64).unwrap_or_default();
    let key = Key::<Aes256Gcm>::from_slice(&key_bytes);
    let cipher = Aes256Gcm::new(key);

    let nonce_bytes = general_purpose::STANDARD.decode(nonce_b64).unwrap_or_default();
    let nonce = Nonce::from_slice(&nonce_bytes);
    let cipher_bytes = general_purpose::STANDARD.decode(cipher_b64).unwrap_or_default();

    let plain = cipher.decrypt(nonce, cipher_bytes.as_ref()).unwrap_or_default();
    String::from_utf8(plain).unwrap_or_default()
}
