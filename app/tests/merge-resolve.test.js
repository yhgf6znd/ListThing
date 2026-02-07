import { describe, it, expect } from 'vitest';
import { resolveMerge } from '../src/merge-resolve';

const localSnapshot = {
  meta: { schema_version: 1 },
  templates: [{ id: 't1', name: 'A', fields: [] }],
  records: [{ id: 'r1', template_id: 't1', cipher_b64: 'c1', nonce_b64: 'n1' }],
};

const incomingSnapshot = {
  meta: { schema_version: 1 },
  templates: [
    { id: 't1', name: 'A', fields: [{ id: 'f1', label: 'Field', type: 'text' }] },
    { id: 't2', name: 'B', fields: [] },
  ],
  records: [
    { id: 'r1', template_id: 't1', cipher_b64: 'c2', nonce_b64: 'n2' },
    { id: 'r2', template_id: 't2', cipher_b64: 'c3', nonce_b64: 'n3' },
  ],
};

describe('resolveMerge', () => {
  it('keeps local data by default', () => {
    const merged = resolveMerge({ localSnapshot, incomingSnapshot });
    expect(merged.templates).toHaveLength(2);
    expect(merged.records).toHaveLength(2);
    const template = merged.templates.find((t) => t.id === 't1');
    expect(template.fields).toHaveLength(0);
  });

  it('uses incoming when selected', () => {
    const merged = resolveMerge({
      localSnapshot,
      incomingSnapshot,
      templateChoices: { t1: 'incoming' },
      recordChoices: { r1: 'incoming' },
    });

    const template = merged.templates.find((t) => t.id === 't1');
    const record = merged.records.find((r) => r.id === 'r1');
    expect(template.fields).toHaveLength(1);
    expect(record.cipher_b64).toBe('c2');
  });

  it('throws without snapshots', () => {
    expect(() => resolveMerge()).toThrow(/Missing snapshots/);
  });
});
