import { describe, it, expect } from 'vitest';
import { filterRecords } from '../src/search-filter';

describe('search and filter helpers', () => {
  const records = [
    {
      template_id: 't1',
      values: { Name: 'Alpha', Note: 'First' },
      tags: ['urgent'],
    },
    {
      template_id: 't2',
      values: { Name: 'Beta', Note: 'Second' },
      tags: ['later'],
    },
  ];

  it('filters by query', () => {
    const result = filterRecords(records, {
      query: 'alpha',
      templateId: '',
      tag: '',
    });
    expect(result).toHaveLength(1);
  });

  it('filters by template', () => {
    const result = filterRecords(records, {
      query: '',
      templateId: 't2',
      tag: '',
    });
    expect(result).toHaveLength(1);
  });

  it('filters by tag', () => {
    const result = filterRecords(records, {
      query: '',
      templateId: '',
      tag: 'urgent',
    });
    expect(result).toHaveLength(1);
  });
});
