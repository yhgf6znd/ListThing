function normalizeField(field) {
  return {
    id: field.id,
    label: field.label,
    type: field.type,
  };
}

function normalizeFields(fields = []) {
  return fields.map(normalizeField);
}

function fieldsSignature(fields = []) {
  return normalizeFields(fields)
    .sort((a, b) => (a.id || '').localeCompare(b.id || ''))
    .map((field) => `${field.id}|${field.label}|${field.type}`)
    .join('::');
}

function templateKeyByName(template) {
  return (template?.name || '').trim().toLowerCase();
}

function compareTemplateFields(local, incoming) {
  const localFields = normalizeFields(local.fields || []);
  const incomingFields = normalizeFields(incoming.fields || []);
  const localMap = new Map(localFields.map((field) => [field.id, field]));
  const incomingMap = new Map(
    incomingFields.map((field) => [field.id, field]),
  );
  const fieldConflicts = [];

  const ids = new Set([...localMap.keys(), ...incomingMap.keys()]);
  ids.forEach((id) => {
    const localField = localMap.get(id);
    const incomingField = incomingMap.get(id);
    if (!localField || !incomingField) {
      fieldConflicts.push({
        field_id: id,
        reason: 'field_missing',
        local: localField || null,
        incoming: incomingField || null,
      });
      return;
    }
    if (
      localField.label !== incomingField.label ||
      localField.type !== incomingField.type
    ) {
      fieldConflicts.push({
        field_id: id,
        reason: 'field_mismatch',
        local: localField,
        incoming: incomingField,
      });
    }
  });

  return fieldConflicts;
}

export function detectTemplateConflicts(localTemplates = [], incomingTemplates = []) {
  const byId = new Map(localTemplates.map((t) => [t.id, t]));
  const byName = new Map(
    localTemplates.map((t) => [templateKeyByName(t), t]),
  );
  const conflicts = [];
  const fieldConflicts = [];

  incomingTemplates.forEach((incoming) => {
    const local = byId.get(incoming.id);
    if (local) {
      const fieldsMatch =
        fieldsSignature(local.fields) === fieldsSignature(incoming.fields);
      if (!fieldsMatch) {
        const fieldDiffs = compareTemplateFields(local, incoming);
        fieldConflicts.push(
          ...fieldDiffs.map((conflict) => ({
            ...conflict,
            template_id: incoming.id,
          })),
        );
      }
      conflicts.push({
        template_id: incoming.id,
        reason: 'template_id_collision',
        local,
        incoming,
        fieldConflictCount: fieldConflicts.filter(
          (conflict) => conflict.template_id === incoming.id,
        ).length,
      });
      return;
    }

    const nameKey = templateKeyByName(incoming);
    if (!nameKey) return;
    const localByName = byName.get(nameKey);
    if (localByName) {
      const fieldsMatch =
        fieldsSignature(localByName.fields) ===
        fieldsSignature(incoming.fields);
      if (!fieldsMatch) {
        const fieldDiffs = compareTemplateFields(localByName, incoming);
        fieldConflicts.push(
          ...fieldDiffs.map((conflict) => ({
            ...conflict,
            template_id: incoming.id,
          })),
        );
        conflicts.push({
          template_id: incoming.id,
          reason: 'template_name_collision',
          local: localByName,
          incoming,
          fieldConflictCount: fieldDiffs.length,
        });
      }
    }
  });

  return { conflicts, fieldConflicts };
}

function compareRecordPayloads(localPayload, incomingPayload) {
  const keys = new Set([
    ...Object.keys(localPayload || {}),
    ...Object.keys(incomingPayload || {}),
  ]);
  const fieldConflicts = [];
  keys.forEach((key) => {
    const localValue = localPayload?.[key];
    const incomingValue = incomingPayload?.[key];
    if (localValue !== incomingValue) {
      fieldConflicts.push({
        field_id: key,
        reason: 'field_value_mismatch',
        local: localValue ?? null,
        incoming: incomingValue ?? null,
      });
    }
  });
  return fieldConflicts;
}

export function detectRecordConflicts(
  localRecords = [],
  incomingRecords = [],
  payloadLookup = null,
) {
  const byId = new Map(localRecords.map((r) => [r.id, r]));
  const conflicts = [];
  const fieldConflicts = [];

  incomingRecords.forEach((incoming) => {
    const local = byId.get(incoming.id);
    if (!local) return;

    const identical =
      local.cipher_b64 === incoming.cipher_b64 &&
      local.nonce_b64 === incoming.nonce_b64;
    conflicts.push({
      record_id: incoming.id,
      reason: 'record_id_collision',
      identical,
      local,
      incoming,
    });

    if (payloadLookup) {
      const localPayload = payloadLookup(local, 'local');
      const incomingPayload = payloadLookup(incoming, 'incoming');
      const fieldDiffs = compareRecordPayloads(localPayload, incomingPayload);
      fieldConflicts.push(
        ...fieldDiffs.map((conflict) => ({
          ...conflict,
          record_id: incoming.id,
        })),
      );
    }
  });

  return { conflicts, fieldConflicts };
}

export function detectConflicts({
  localTemplates = [],
  incomingTemplates = [],
  localRecords = [],
  incomingRecords = [],
  payloadLookup = null,
} = {}) {
  const templateResult = detectTemplateConflicts(
    localTemplates,
    incomingTemplates,
  );
  const recordResult = detectRecordConflicts(
    localRecords,
    incomingRecords,
    payloadLookup,
  );

  return {
    templateConflicts: templateResult.conflicts,
    templateFieldConflicts: templateResult.fieldConflicts,
    recordConflicts: recordResult.conflicts,
    recordFieldConflicts: recordResult.fieldConflicts,
  };
}
