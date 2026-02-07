import { describe, it, expect, vi } from 'vitest';

describe('crypto init', () => {
  it('does not throw when the wasm module is missing', async () => {
    vi.resetModules();
    vi.doMock('/wasm/pkg/listthing_wasm.js', () => {
      throw new Error('missing wasm');
    });

    const { initCrypto } = await import('../src/crypto.js');

    await expect(initCrypto()).resolves.toBeUndefined();
  });
});
