import { describe, it, expect } from 'vitest';
import { dryRunMerge } from '../src/merge-dry-run';

const localTemplates = [{ id: 't1', name: 'A', fields: [] }];
const localRecords = [{ id: 'r1', template_id: 't1', cipher_b64: 'c', nonce_b64: 'n' }];
const incomingTemplates = [{ id: 't2', name: 'B', fields: [] }];
const incomingRecords = [{ id: 'r2', template_id: 't2', cipher_b64: 'c2', nonce_b64: 'n2' }];

const incomingTemplatesConflict = [{ id: 't1', name: 'A', fields: [{ id: 'f1', label: 'Label', type: 'text' }] }];
const incomingRecordsConflict = [{ id: 'r1', template_id: 't1', cipher_b64: 'c2', nonce_b64: 'n2' }];

describe('dryRunMerge', () => {
  it('returns zero additions for keep-local', () => {
    const report = dryRunMerge({
      mode: 'keep-local',
      localTemplates,
      localRecords,
      incomingTemplates,
      incomingRecords,
    });

    expect(report.templatesAdded).toBe(0);
    expect(report.recordsAdded).toBe(0);
  });

  it('returns incoming counts for replace', () => {
    const report = dryRunMerge({
      mode: 'replace',
      localTemplates,
      localRecords,
      incomingTemplates,
      incomingRecords,
    });

    expect(report.templatesAdded).toBe(1);
    expect(report.recordsAdded).toBe(1);
  });

  it('returns append counts excluding id collisions', () => {
    const report = dryRunMerge({
      mode: 'append',
      localTemplates,
      localRecords,
      incomingTemplates: [...incomingTemplates, ...incomingTemplatesConflict],
      incomingRecords: [...incomingRecords, ...incomingRecordsConflict],
    });

    expect(report.templatesAdded).toBe(1);
    expect(report.recordsAdded).toBe(1);
    expect(report.templateConflicts.length).toBeGreaterThan(0);
    expect(report.recordConflicts.length).toBeGreaterThan(0);
  });

  it('throws on unknown mode', () => {
    expect(() =>
      dryRunMerge({
        mode: 'wat',
        localTemplates,
        localRecords,
        incomingTemplates,
        incomingRecords,
      }),
    ).toThrow(/Unknown merge mode/);
  });
});
