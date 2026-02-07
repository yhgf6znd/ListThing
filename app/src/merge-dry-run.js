import { detectConflicts } from './merge-conflicts';

function buildIdSet(items = []) {
  return new Set(items.map((item) => item.id));
}

export function dryRunMerge({
  mode = 'replace',
  localTemplates = [],
  localRecords = [],
  incomingTemplates = [],
  incomingRecords = [],
  payloadLookup = null,
} = {}) {
  if (mode === 'keep-local') {
    return {
      mode,
      templatesAdded: 0,
      recordsAdded: 0,
      templateConflicts: [],
      recordConflicts: [],
      fieldConflicts: [],
    };
  }

  const {
    templateConflicts,
    templateFieldConflicts,
    recordConflicts,
    recordFieldConflicts,
  } = detectConflicts({
    localTemplates,
    incomingTemplates,
    localRecords,
    incomingRecords,
    payloadLookup,
  });

  if (mode === 'replace' || mode === 'keep-imported') {
    return {
      mode,
      templatesAdded: incomingTemplates.length,
      recordsAdded: incomingRecords.length,
      templateConflicts,
      recordConflicts,
      fieldConflicts: [...templateFieldConflicts, ...recordFieldConflicts],
    };
  }

  if (mode !== 'append') {
    throw new Error(`Unknown merge mode: ${mode}`);
  }

  const localTemplateIds = buildIdSet(localTemplates);
  const localRecordIds = buildIdSet(localRecords);
  const templatesAdded = incomingTemplates.filter(
    (template) => !localTemplateIds.has(template.id),
  ).length;
  const recordsAdded = incomingRecords.filter(
    (record) => !localRecordIds.has(record.id),
  ).length;

  return {
    mode,
    templatesAdded,
    recordsAdded,
    templateConflicts,
    recordConflicts,
    fieldConflicts: [...templateFieldConflicts, ...recordFieldConflicts],
  };
}
