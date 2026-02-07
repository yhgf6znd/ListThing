function normalizeChoice(value) {
  return value === 'incoming' ? 'incoming' : 'local';
}

function buildTemplateKey(template) {
  return (template?.name || '').trim().toLowerCase();
}

export function resolveMerge({
  localSnapshot,
  incomingSnapshot,
  templateChoices = {},
  recordChoices = {},
} = {}) {
  if (!localSnapshot || !incomingSnapshot) {
    throw new Error('Missing snapshots for merge resolution.');
  }

  const localTemplates = localSnapshot.templates || [];
  const localRecords = localSnapshot.records || [];
  const incomingTemplates = incomingSnapshot.templates || [];
  const incomingRecords = incomingSnapshot.records || [];

  const resolvedTemplates = new Map(localTemplates.map((t) => [t.id, t]));
  const nameIndex = new Map(
    localTemplates.map((t) => [buildTemplateKey(t), t]),
  );

  incomingTemplates.forEach((incoming) => {
    const local = resolvedTemplates.get(incoming.id);
    if (local) {
      const choice = normalizeChoice(templateChoices[incoming.id]);
      if (choice === 'incoming') {
        resolvedTemplates.set(incoming.id, incoming);
      }
      return;
    }

    const nameKey = buildTemplateKey(incoming);
    if (nameKey && nameIndex.has(nameKey)) {
      const choice = normalizeChoice(templateChoices[incoming.id]);
      if (choice === 'incoming') {
        resolvedTemplates.set(incoming.id, incoming);
      }
      return;
    }

    resolvedTemplates.set(incoming.id, incoming);
  });

  const resolvedRecords = new Map(localRecords.map((r) => [r.id, r]));
  incomingRecords.forEach((incoming) => {
    const local = resolvedRecords.get(incoming.id);
    if (local) {
      const choice = normalizeChoice(recordChoices[incoming.id]);
      if (choice === 'incoming') {
        resolvedRecords.set(incoming.id, incoming);
      }
      return;
    }
    resolvedRecords.set(incoming.id, incoming);
  });

  return {
    meta: localSnapshot.meta,
    templates: Array.from(resolvedTemplates.values()),
    records: Array.from(resolvedRecords.values()),
  };
}
