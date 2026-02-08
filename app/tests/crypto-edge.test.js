import { describe, it, expect } from 'vitest';
import { deriveKey, encryptPayload, decryptPayload, randomSaltB64 } from '../src/crypto';


describe('crypto edge cases', () => {
  it('derives different keys for different salts', async () => {
    const saltA = randomSaltB64();
    const saltB = randomSaltB64();
    const keyA = await deriveKey('password', saltA);
    const keyB = await deriveKey('password', saltB);
    expect(keyA).not.toBe(keyB);
  });

  it('encrypts and decrypts large payloads', async () => {
    const key = await deriveKey('password', randomSaltB64());
    const payload = {
      big: 'x'.repeat(10000),
      count: 123,
    };
    const { cipherB64, nonceB64 } = await encryptPayload(key, payload);
    const decrypted = await decryptPayload(key, cipherB64, nonceB64);
    expect(decrypted.big).toHaveLength(10000);
    expect(decrypted.count).toBe(123);
  });

  it('fails decryption with wrong key', async () => {
    const salt = randomSaltB64();
    const keyA = await deriveKey('password', salt);
    const keyB = await deriveKey('other', salt);
    const payload = { value: 'secret' };
    const { cipherB64, nonceB64 } = await encryptPayload(keyA, payload);
    await expect(decryptPayload(keyB, cipherB64, nonceB64)).rejects.toThrow();
  });
});
