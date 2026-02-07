import { describe, it, expect } from 'vitest';
import { initStore } from '../src/db.js';

const sampleTemplate = {
  name: 'Sample',
  source: 'custom',
  fields: [{ id: 'field-1', label: 'Field 1', type: 'text' }]
};

describe('db store', () => {
  it('initializes meta with schema and KDF params', async () => {
    const store = await initStore('password');
    const meta = store.getMeta();

    expect(meta.schema_version).toBe(1);
    expect(meta.salt_b64).toBeTypeOf('string');
    expect(meta.salt_b64.length).toBeGreaterThan(0);
    expect(meta.kdf_params).toMatchObject({
      algorithm: 'PBKDF2',
      hash: 'SHA-256',
      iterations: 120000,
      salt_bytes: 16,
      key_bytes: 32
    });
  });

  it('adds templates with created_at timestamps', async () => {
    const store = await initStore('password');
    const template = store.addTemplate(sampleTemplate);

    expect(template.id).toBeTypeOf('string');
    expect(template.created_at).toBeTypeOf('string');
    expect(store.listTemplates()).toHaveLength(1);
  });

  it('encrypts and decrypts record payloads', async () => {
    const store = await initStore('password');
    const template = store.addTemplate(sampleTemplate);

    const record = await store.addRecord(template.id, { 'field-1': 'hello' });
    expect(record.cipher_b64).toBeTypeOf('string');
    expect(record.nonce_b64).toBeTypeOf('string');
    expect(record.template_id).toBe(template.id);

    const decrypted = await store.decryptRecord(record);
    expect(decrypted).toEqual({ 'field-1': 'hello' });
  });

  it('replaces state on JSON import', async () => {
    const store = await initStore('password');
    const template = store.addTemplate(sampleTemplate);
    await store.addRecord(template.id, { 'field-1': 'alpha' });

    const snapshot = store.exportJson();

    store.addTemplate({
      name: 'Extra',
      source: 'custom',
      fields: [{ id: 'field-2', label: 'Field 2', type: 'text' }]
    });
    expect(store.listTemplates()).toHaveLength(2);

    store.importJson(snapshot, 'replace');
    expect(store.listTemplates()).toHaveLength(1);
    expect(store.listRecords()).toHaveLength(1);
  });

  it('appends imports while remapping conflicting IDs', async () => {
    const store = await initStore('password');
    const template = store.addTemplate(sampleTemplate);
    const record = await store.addRecord(template.id, { 'field-1': 'alpha' });

    const incoming = JSON.parse(store.exportJson());
    incoming.templates[0].id = template.id;
    incoming.records[0].id = record.id;
    incoming.records[0].template_id = template.id;

    store.importJson(JSON.stringify(incoming), 'append');

    const templates = store.listTemplates();
    const records = store.listRecords();

    expect(templates).toHaveLength(2);
    expect(records).toHaveLength(2);

    const templateIds = new Set(templates.map((t) => t.id));
    expect(templateIds.size).toBe(2);

    const appended = records.find((r) => r.id !== record.id);
    expect(appended).toBeTruthy();
    expect(templateIds.has(appended.template_id)).toBe(true);
  });

  it('rejects imports with invalid schema version', async () => {
    const store = await initStore('password');
    const incoming = JSON.parse(store.exportJson());
    incoming.meta.schema_version = 999;

    expect(() => store.importJson(JSON.stringify(incoming), 'replace')).toThrow(
      /Unsupported schema version/,
    );
  });

  it('rejects imports missing crypto metadata', async () => {
    const store = await initStore('password');
    const incoming = JSON.parse(store.exportJson());
    delete incoming.meta.kdf_params;

    expect(() => store.importJson(JSON.stringify(incoming), 'replace')).toThrow(
      /Missing crypto metadata/,
    );
  });
});
