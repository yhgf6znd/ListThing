import { describe, it, expect } from 'vitest';
import {
  detectTemplateConflicts,
  detectRecordConflicts,
  detectConflicts,
} from '../src/merge-conflicts';

const templateA = {
  id: 't-1',
  name: 'Accounts',
  fields: [
    { id: 'f-1', label: 'User', type: 'text' },
    { id: 'f-2', label: 'Pass', type: 'secret' },
  ],
};

const templateAChanged = {
  id: 't-1',
  name: 'Accounts',
  fields: [
    { id: 'f-1', label: 'Username', type: 'text' },
    { id: 'f-2', label: 'Pass', type: 'secret' },
  ],
};

const templateB = {
  id: 't-2',
  name: 'Accounts',
  fields: [{ id: 'f-1', label: 'User', type: 'text' }],
};

const recordA = {
  id: 'r-1',
  template_id: 't-1',
  cipher_b64: 'cipher-a',
  nonce_b64: 'nonce-a',
};

const recordAChanged = {
  id: 'r-1',
  template_id: 't-1',
  cipher_b64: 'cipher-b',
  nonce_b64: 'nonce-b',
};

describe('merge conflict detection', () => {
  it('detects template id conflicts and field diffs', () => {
    const result = detectTemplateConflicts([templateA], [templateAChanged]);
    expect(result.conflicts).toHaveLength(1);
    expect(result.conflicts[0].reason).toBe('template_id_collision');
    expect(result.fieldConflicts).toHaveLength(1);
    expect(result.fieldConflicts[0].reason).toBe('field_mismatch');
  });

  it('detects template name conflicts when fields differ', () => {
    const result = detectTemplateConflicts([templateA], [templateB]);
    expect(result.conflicts).toHaveLength(1);
    expect(result.conflicts[0].reason).toBe('template_name_collision');
  });

  it('detects record id conflicts and flags identical', () => {
    const result = detectRecordConflicts([recordA], [recordA]);
    expect(result.conflicts).toHaveLength(1);
    expect(result.conflicts[0].identical).toBe(true);
  });

  it('detects record field conflicts when payloads differ', () => {
    const payloadLookup = (record, side) =>
      side === 'local' ? { a: '1' } : { a: '2' };
    const result = detectRecordConflicts(
      [recordA],
      [recordAChanged],
      payloadLookup,
    );
    expect(result.conflicts).toHaveLength(1);
    expect(result.fieldConflicts).toHaveLength(1);
    expect(result.fieldConflicts[0].reason).toBe('field_value_mismatch');
  });

  it('aggregates conflicts in detectConflicts', () => {
    const result = detectConflicts({
      localTemplates: [templateA],
      incomingTemplates: [templateAChanged],
      localRecords: [recordA],
      incomingRecords: [recordAChanged],
    });

    expect(result.templateConflicts).toHaveLength(1);
    expect(result.recordConflicts).toHaveLength(1);
  });
});
