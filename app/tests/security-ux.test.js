import { describe, it, expect } from 'vitest';
import { assessPasswordStrength } from '../src/security-ux';


describe('security ux helpers', () => {
  it('flags weak passwords', () => {
    const result = assessPasswordStrength('short');
    expect(result.label).toBe('weak');
  });

  it('flags strong passwords', () => {
    const result = assessPasswordStrength('Str0ng!Pass');
    expect(result.label).toBe('strong');
  });
});
