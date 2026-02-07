import { describe, it, expect, vi } from "vitest";

describe("crypto init", () => {
  it("does not throw when the wasm module is missing", async () => {
    vi.resetModules();

    const { initCrypto } = await import("../src/crypto.js");

    await expect(initCrypto()).resolves.toBeUndefined();
  });
});
