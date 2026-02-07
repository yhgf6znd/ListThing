export const CATEGORY_PRESETS = [
  {
    id: 'accounts',
    name: 'Accounts',
    fields: [
      { id: 'service', label: 'Service', type: 'text' },
      { id: 'username', label: 'Username', type: 'text' },
      { id: 'password', label: 'Password', type: 'secret' },
      { id: 'url', label: 'URL', type: 'text' }
    ]
  },
  {
    id: 'home_inventory',
    name: 'Home Inventory',
    fields: [
      { id: 'item', label: 'Item', type: 'text' },
      { id: 'serial', label: 'Serial Number', type: 'text' },
      { id: 'value', label: 'Estimated Value', type: 'number' },
      { id: 'notes', label: 'Notes', type: 'text' }
    ]
  },
  {
    id: 'devices',
    name: 'Devices',
    fields: [
      { id: 'device_name', label: 'Device Name', type: 'text' },
      { id: 'model', label: 'Model', type: 'text' },
      { id: 'serial', label: 'Serial', type: 'text' },
      { id: 'purchase_date', label: 'Purchase Date', type: 'date' }
    ]
  },
  {
    id: 'memberships',
    name: 'Memberships',
    fields: [
      { id: 'provider', label: 'Provider', type: 'text' },
      { id: 'member_id', label: 'Member ID', type: 'text' },
      { id: 'renewal_date', label: 'Renewal Date', type: 'date' },
      { id: 'notes', label: 'Notes', type: 'text' }
    ]
  }
];

export function clonePresetTemplate(preset) {
  const fields = preset.fields.map((field) => ({
    id: crypto.randomUUID(),
    label: field.label,
    type: field.type
  }));
  return {
    name: preset.name,
    fields,
    source: 'preset',
    category_id: preset.id,
    category_name: preset.name
  };
}

export function normalizeCategory(template) {
  return {
    ...template,
    category_id: template.category_id || template.categoryId || 'custom',
    category_name: template.category_name || template.categoryName || 'Custom'
  };
}
