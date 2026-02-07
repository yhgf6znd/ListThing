export function filterRecords(records, { query = '', templateId = '', tag = '' } = {}) {
  const q = query.trim().toLowerCase();
  return records.filter((record) => {
    if (templateId && record.template_id !== templateId) return false;
    if (tag && !(record.tags || []).includes(tag)) return false;
    if (!q) return true;
    const haystack = Object.values(record.values || {})
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}
