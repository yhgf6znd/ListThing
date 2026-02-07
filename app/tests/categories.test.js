import { describe, it, expect, vi } from 'vitest';
import { CATEGORY_PRESETS, clonePresetTemplate, normalizeCategory } from '../src/categories';

describe('categories', () => {
  it('clones preset templates with new field ids and category info', () => {
    const preset = CATEGORY_PRESETS[0];
    const spy = vi.spyOn(globalThis.crypto, 'randomUUID');
    spy.mockReturnValueOnce('field-1');

    const template = clonePresetTemplate({
      ...preset,
      fields: [{ id: 'orig', label: 'Item', type: 'text' }]
    });

    expect(template.source).toBe('preset');
    expect(template.category_id).toBe(preset.id);
    expect(template.category_name).toBe(preset.name);
    expect(template.fields[0].id).toBe('field-1');

    spy.mockRestore();
  });

  it('normalizes missing category fields', () => {
    const normalized = normalizeCategory({ name: 'Custom', fields: [] });

    expect(normalized.category_id).toBe('custom');
    expect(normalized.category_name).toBe('Custom');
  });
});
