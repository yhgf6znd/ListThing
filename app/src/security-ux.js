export function assessPasswordStrength(value) {
  const checks = [];
  if (value.length >= 8) checks.push('length');
  if (/[A-Z]/.test(value)) checks.push('uppercase');
  if (/[a-z]/.test(value)) checks.push('lowercase');
  if (/[0-9]/.test(value)) checks.push('digit');
  if (/[^A-Za-z0-9]/.test(value)) checks.push('symbol');

  let label = 'weak';
  if (checks.length >= 4) label = 'strong';
  else if (checks.length >= 3) label = 'ok';

  const missing = [];
  if (!checks.includes('length')) missing.push('8+ chars');
  if (!checks.includes('uppercase')) missing.push('uppercase');
  if (!checks.includes('lowercase')) missing.push('lowercase');
  if (!checks.includes('digit')) missing.push('digit');
  if (!checks.includes('symbol')) missing.push('symbol');

  return {
    label,
    hint: missing.length ? `Add ${missing.join(', ')}` : 'Looks good.',
  };
}
