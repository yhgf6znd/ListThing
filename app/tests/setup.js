import { beforeEach } from 'vitest';
import { webcrypto } from 'node:crypto';

if (!globalThis.crypto) {
  globalThis.crypto = webcrypto;
}

if (!globalThis.btoa) {
  globalThis.btoa = (input = '') => Buffer.from(input, 'binary').toString('base64');
}

if (!globalThis.atob) {
  globalThis.atob = (input = '') => Buffer.from(input, 'base64').toString('binary');
}

beforeEach(() => {
  if (globalThis.localStorage) {
    globalThis.localStorage.clear();
  }
});
