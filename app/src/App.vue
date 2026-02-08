<template>
  <div class="app">
    <aside class="sidebar">
      <header>
        <h1>ListThing</h1>
        <p class="muted">Encrypted personal inventory and account tracker.</p>
      </header>

      <section class="card mt-16" v-if="viewState === VIEW_STATES.ONBOARDING">
        <h2>Create Account</h2>
        <label for="account-name">Account Name</label>
        <input id="account-name" v-model="accountName" placeholder="e.g. Personal Vault" />
        <label for="password">Password</label>
        <input id="password" type="password" v-model="password" placeholder="Create a password" />
        <label for="password-confirm">Confirm Password</label>
        <input id="password-confirm" type="password" v-model="passwordConfirm" placeholder="Confirm password" />
        <p class="muted">Strength: {{ passwordStrength }}</p>
        <p class="muted">{{ passwordHint }}</p>
        <button class="mt-12" @click="submitOnboarding" :disabled="!accountName || !password || !passwordConfirm">
          Create Account
        </button>
        <p class="muted error" v-if="onboardingError">{{ onboardingError }}</p>
      </section>

      <section class="card mt-16" v-else-if="viewState === VIEW_STATES.SELECT">
        <h2>Select Account</h2>
        <p class="muted">Choose a vault or create a new one.</p>
        <div class="list mt-12">
          <button v-for="acct in accounts" :key="acct.id" class="secondary" @click="selectAccount(acct.id)">
            {{ acct.name }}
          </button>
        </div>
        <button class="mt-12" @click="beginCreateAccount">Create New Account</button>
      </section>

      <section class="card mt-16" v-else>
        <h2>Vault Access</h2>
        <p class="muted" v-if="activeAccount">Active: {{ activeAccount.name }}</p>
        <label for="password">Password</label>
        <input id="password" type="password" v-model="password" placeholder="Enter password to unlock" />
        <button class="mt-12" @click="unlock" :disabled="!password">
          {{ unlocked ? 'Re-unlock' : 'Unlock' }}
        </button>
        <label class="mt-10" for="lock-timeout">Auto-Lock (minutes)</label>
        <input id="lock-timeout" type="number" min="1" max="60" v-model.number="lockTimeoutMinutes" @change="resetLockTimer" />
        <div class="row mt-10">
          <button class="ghost" @click="lockVault" v-if="unlocked">Lock</button>
          <button class="ghost" @click="switchAccount" v-if="accounts.length">Switch Account</button>
        </div>
        <p class="muted error" v-if="storeError">{{ storeError }}</p>
        <p class="muted error" v-if="lockMessage">{{ lockMessage }}</p>
        <p class="muted" v-if="unlocked">Vault ready. All records are encrypted.</p>
      </section>

      <section class="card" v-if="sqliteStatus">
        <h2>SQLite Engine</h2>
        <p class="muted" v-if="sqliteStatus === 'loading'">Loading SQLite WASM…</p>
        <p class="muted" v-else-if="sqliteStatus === 'ready'">SQLite ready.</p>
        <p class="muted error" v-else-if="sqliteStatus === 'error'">{{ sqliteError }}</p>
        <button class="ghost mt-10" v-if="sqliteStatus === 'error'" @click="loadSqlite">
          Retry Load
        </button>
      </section>

      <section class="card" v-if="unlocked">
        <h2>Export / Import</h2>
        <p class="muted">Download a SQLite vault or JSON backup.</p>
        <p class="muted error" v-if="exportError">{{ exportError }}</p>
        <p class="muted error" v-if="importError">{{ importError }}</p>
        <p class="muted" v-if="importReport">{{ importReport }}</p>
        <p class="muted" v-if="exportReport">{{ exportReport }}</p>
        <p class="muted error" v-if="mergeError">{{ mergeError }}</p>
        <button @click="downloadSqlite">Download SQLite Vault</button>
        <button @click="downloadJson">Download JSON Backup</button>
        <label for="import-sqlite">Import SQLite Vault</label>
        <input id="import-sqlite" type="file" accept=".sqlite,application/x-sqlite3" @change="importSqliteFile" />
        <label for="import">Import JSON</label>
        <input id="import" type="file" accept="application/json" @change="importJson" />
        <label for="merge">Merge Strategy</label>
        <select id="merge" v-model="mergeStrategy">
          <option value="replace">Replace local data</option>
          <option value="keep-local">Keep local</option>
          <option value="keep-imported">Use imported</option>
          <option value="append">Append with new IDs</option>
        </select>
        <button class="ghost mt-10" @click="openMergeDoc">Merge Options Guide</button>
        <div class="card compact mt-12" v-if="mergePreview">
          <h3>Merge Preview</h3>
          <p class="muted">
            Mode: {{ mergePreview.mode }} · Templates added: {{ mergePreview.templatesAdded }} ·
            Records added: {{ mergePreview.recordsAdded }}
          </p>
          <div class="stack mt-10" v-if="mergePreview.templateConflicts.length">
            <strong>Template Conflicts</strong>
            <div v-for="conflict in mergePreview.templateConflicts" :key="conflict.template_id" class="row">
              <span class="muted">{{ conflict.template_id }}</span>
              <select
                :value="templateResolutions[conflict.template_id]"
                @change="updateTemplateResolution(conflict.template_id, $event.target.value)"
              >
                <option value="local">Keep local</option>
                <option value="incoming">Use imported</option>
              </select>
            </div>
          </div>
          <div class="stack mt-10" v-if="mergePreview.recordConflicts.length">
            <strong>Record Conflicts</strong>
            <div v-for="conflict in mergePreview.recordConflicts" :key="conflict.record_id" class="row">
              <span class="muted">{{ conflict.record_id }}</span>
              <select
                :value="recordResolutions[conflict.record_id]"
                @change="updateRecordResolution(conflict.record_id, $event.target.value)"
              >
                <option value="local">Keep local</option>
                <option value="incoming">Use imported</option>
              </select>
            </div>
          </div>
          <button class="mt-10" @click="applyJsonMerge">Apply JSON Merge</button>
        </div>
      </section>

      <section class="card" v-if="unlocked">
        <h2>Re-Key Vault</h2>
        <p class="muted">Change the vault password and re-encrypt all records.</p>
        <label for="rekey-current">Current Password</label>
        <input id="rekey-current" type="password" v-model="rekeyCurrent" placeholder="Current password" />
        <label for="rekey-new">New Password</label>
        <input id="rekey-new" type="password" v-model="rekeyNext" placeholder="New password" />
        <label for="rekey-confirm">Confirm New Password</label>
        <input id="rekey-confirm" type="password" v-model="rekeyConfirm" placeholder="Confirm new password" />
        <button class="mt-10" @click="rekeyVault">Update Password</button>
        <p class="muted error" v-if="rekeyError">{{ rekeyError }}</p>
        <p class="muted" v-if="rekeySuccess">{{ rekeySuccess }}</p>
      </section>
    </aside>

    <main class="main">
      <section class="card" v-if="viewState === VIEW_STATES.LOCKED">
        <h2>Vault Locked</h2>
        <p class="muted">Unlock to manage templates and records.</p>
      </section>

      <section class="card" v-if="unlocked">
        <h2>Templates</h2>
        <p class="muted">Create custom schemas or load a predefined set.</p>
        <p class="muted error" v-if="templateError">{{ templateError }}</p>
        <div class="grid two-col">
          <div class="stack">
            <label>Predefined Templates</label>
            <select v-model="selectedPreset">
              <option value="">Select a preset</option>
              <option v-for="preset in presets" :key="preset.id" :value="preset.id">
                {{ preset.name }}
              </option>
            </select>
            <button class="secondary mt-10" @click="loadPreset" :disabled="!selectedPreset">
              Load Preset
            </button>
          </div>
          <div class="stack">
            <label>Category</label>
            <select v-model="newTemplateCategory">
              <option value="custom">Custom</option>
              <option v-for="category in presets" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
            <label>New Template Name</label>
            <input v-model="newTemplateName" placeholder="e.g. Home Inventory" />
            <div class="list mt-10">
              <div v-for="(field, index) in newTemplateFields" :key="field.id" class="grid" style="grid-template-columns: 1fr 1fr auto;">
                <input v-model="field.label" placeholder="Field label" />
                <select v-model="field.type">
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="date">Date</option>
                  <option value="secret">Secret</option>
                </select>
                <button class="ghost" @click="removeField(index)">Remove</button>
              </div>
              <button class="secondary" @click="addField">Add Field</button>
            </div>
            <button class="mt-10" @click="createTemplate" :disabled="!newTemplateName || newTemplateFields.length === 0">
              Save Template
            </button>
          </div>
        </div>
        <div class="list mt-16">
          <div v-for="template in templates" :key="template.id" class="tag">
            {{ template.name }} · {{ template.fields.length }} fields · {{ template.category_name || 'Custom' }}
            <button class="ghost ml-10" @click="startTemplateEdit(template)">Edit</button>
          </div>
        </div>
        <div class="card compact mt-12" v-if="templateEditId">
          <h3>Edit Template</h3>
          <label for="edit-template-name">Template Name</label>
          <input id="edit-template-name" v-model="editTemplateName" placeholder="Template name" />
          <div class="list mt-10">
            <div v-for="(field, index) in editTemplateFields" :key="field.id" class="grid" style="grid-template-columns: 1fr 1fr auto;">
              <input v-model="field.label" placeholder="Field label" />
              <select v-model="field.type">
                <option value="text">Text</option>
                <option value="number">Number</option>
                <option value="date">Date</option>
                <option value="secret">Secret</option>
              </select>
              <button class="ghost" @click="removeEditField(index)">Remove</button>
            </div>
            <button class="secondary" @click="addEditField">Add Field</button>
          </div>
          <div class="row mt-10">
            <button class="secondary" @click="saveTemplateEdit">Save Changes</button>
            <button class="ghost" @click="cancelTemplateEdit">Cancel</button>
          </div>
          <p class="muted error" v-if="templateEditError">{{ templateEditError }}</p>
        </div>
      </section>

      <section class="card" v-if="unlocked">
        <h2>New Record</h2>
        <template v-if="templates.length">
          <label>Category</label>
          <select v-model="selectedCategoryId">
            <option value="">Select a category</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>
          <label class="mt-12">Template</label>
          <select v-model="selectedTemplateId" :disabled="!filteredTemplates.length">
            <option value="">Select a template</option>
            <option v-for="template in filteredTemplates" :key="template.id" :value="template.id">
              {{ template.name }}
            </option>
          </select>
          <div v-if="activeTemplate" class="grid mt-12">
            <div v-for="field in activeTemplate.fields" :key="field.id">
              <label>{{ field.label }}</label>
              <input v-if="field.type !== 'secret'" :type="field.type === 'date' ? 'date' : 'text'" v-model="newRecord[field.id]" />
              <input v-else type="password" v-model="newRecord[field.id]" />
            </div>
          </div>
          <label class="mt-12">Tags (comma separated)</label>
          <input v-model="tagInput" placeholder="e.g. finance, urgent" />
          <button class="mt-12" @click="saveRecord" :disabled="!activeTemplate">Save Record</button>
        </template>
        <p v-else class="muted">No templates yet. Create one above to start adding records.</p>
      </section>

      <section class="card" v-if="unlocked">
        <h2>Records</h2>
        <div class="grid two-col">
          <div class="stack">
            <label for="search-records">Search</label>
            <input id="search-records" v-model="searchQuery" placeholder="Search records" />
          </div>
          <div class="stack">
            <label for="template-filter">Template Filter</label>
            <select id="template-filter" v-model="selectedTemplateFilter">
              <option value="">All templates</option>
              <option v-for="template in templates" :key="template.id" :value="template.id">
                {{ template.name }}
              </option>
            </select>
            <label for="tag-filter">Tag Filter</label>
            <select id="tag-filter" v-model="tagFilter">
              <option value="">All tags</option>
              <option v-for="tag in recordTags" :key="tag" :value="tag">{{ tag }}</option>
            </select>
          </div>
        </div>
        <div class="list" v-if="filteredRecordViews.length">
          <div v-for="record in filteredRecordViews" :key="record.id" class="card compact">
            <strong>{{ templateName(record.template_id) }}</strong>
            <p class="muted">{{ record.created_at }}</p>
            <p class="muted">Category: {{ record.category }}</p>
            <p class="muted" v-if="record.tags.length">Tags: {{ record.tags.join(', ') }}</p>
            <div class="grid mt-10">
              <div v-for="(value, label) in record.values" :key="label">
                <span class="muted">{{ label }}</span>
                <div>{{ value || '-' }}</div>
              </div>
            </div>
          </div>
        </div>
        <p v-else class="muted">No records saved yet.</p>
      </section>

      <section class="card" v-if="unlocked">
        <h2>Merge Log</h2>
        <div class="list" v-if="mergeHistory.length">
          <div v-for="entry in mergeHistory" :key="entry.id" class="card compact">
            <strong>{{ entry.mode }}</strong>
            <p class="muted">{{ entry.timestamp }}</p>
            <p class="muted">Templates: {{ entry.templates_added }} · Records: {{ entry.records_added }}</p>
            <p class="muted">Conflicts: {{ entry.conflict_count }}</p>
            <p class="muted" v-if="entry.notes">{{ entry.notes }}</p>
          </div>
        </div>
        <p v-else class="muted">No merges logged yet.</p>
      </section>

      <section class="card" v-if="unlocked">
        <h2>Audit Log</h2>
        <div class="list" v-if="auditLog.length">
          <div v-for="entry in auditLog" :key="entry.id" class="card compact">
            <strong>{{ entry.action }} · {{ entry.entity_type }}</strong>
            <p class="muted">{{ entry.timestamp }}</p>
            <p class="muted" v-if="entry.summary">{{ entry.summary }}</p>
          </div>
        </div>
        <p v-else class="muted">No audit entries yet.</p>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { initSqlite } from './sqlite';
import { initSqliteStore } from './sqlite-store';
import { listAccounts, createAccount } from './accounts';
import { VIEW_STATES } from './auth-state';
import { CATEGORY_PRESETS, clonePresetTemplate, normalizeCategory } from './categories';
import { dryRunMerge } from './merge-dry-run';
import { resolveMerge } from './merge-resolve';
import { assessPasswordStrength } from './security-ux';
import { filterRecords } from './search-filter';

const presets = CATEGORY_PRESETS;

const viewState = ref(VIEW_STATES.LOADING);
const accounts = ref([]);
const activeAccountId = ref('');
const activeAccount = computed(() => accounts.value.find((acct) => acct.id === activeAccountId.value));

const password = ref('');
const passwordConfirm = ref('');
const accountName = ref('');
const unlocked = ref(false);
const store = ref(null);
const templates = ref([]);
const records = ref([]);
const recordViews = ref([]);
const mergeStrategy = ref('replace');
const searchQuery = ref('');
const selectedTemplateFilter = ref('');
const tagFilter = ref('');
const tagInput = ref('');
const recordTags = ref([]);
const auditLog = ref([]);

const selectedPreset = ref('');
const newTemplateName = ref('');
const newTemplateCategory = ref('custom');
const newTemplateFields = ref([
  { id: crypto.randomUUID(), label: 'Name', type: 'text' }
]);
const templateError = ref('');
const templateEditId = ref('');
const editTemplateName = ref('');
const editTemplateFields = ref([]);
const templateEditError = ref('');
const importError = ref('');
const importReport = ref('');
const exportReport = ref('');
const exportError = ref('');
const mergePreview = ref(null);
const mergeError = ref('');
const pendingJson = ref(null);
const templateResolutions = ref({});
const recordResolutions = ref({});
const mergeHistory = ref([]);
const sqliteStatus = ref('idle');
const sqliteError = ref('');
const storeError = ref('');
const onboardingError = ref('');
const passwordStrength = ref('weak');
const passwordHint = ref('');
const lockTimeoutMinutes = ref(5);
const lockMessage = ref('');
let lockTimer = null;
const rekeyCurrent = ref('');
const rekeyNext = ref('');
const rekeyConfirm = ref('');
const rekeyError = ref('');
const rekeySuccess = ref('');

const selectedTemplateId = ref('');
const selectedCategoryId = ref('');
const newRecord = ref({});

const activeTemplate = computed(() => templates.value.find((t) => t.id === selectedTemplateId.value));
const categories = computed(() => {
  const presetOptions = presets.map((preset) => ({ id: preset.id, name: preset.name }));
  const templateCategories = templates.value.map((template) => normalizeCategory(template));
  const customOptions = templateCategories.map((template) => ({
    id: template.category_id,
    name: template.category_name
  }));
  const unique = new Map();
  [...presetOptions, ...customOptions].forEach((opt) => {
    if (!unique.has(opt.id)) unique.set(opt.id, opt);
  });
  unique.set('custom', { id: 'custom', name: 'Custom' });
  return Array.from(unique.values());
});

const filteredTemplates = computed(() => {
  if (!selectedCategoryId.value) return templates.value;
  return templates.value.filter((template) => normalizeCategory(template).category_id === selectedCategoryId.value);
});

async function loadSqlite() {
  sqliteStatus.value = 'loading';
  sqliteError.value = '';
  try {
    await initSqlite();
    sqliteStatus.value = 'ready';
  } catch (err) {
    sqliteStatus.value = 'error';
    sqliteError.value = err?.message || 'SQLite failed to load.';
  }
}

onMounted(() => {
  loadSqlite();
  refreshAccounts();
  setupInactivityTracking();
});

watch(selectedCategoryId, () => {
  selectedTemplateId.value = '';
  newRecord.value = {};
});

watch(records, () => {
  const allTags = new Set();
  records.value.forEach((record) => {
    (record.tags || []).forEach((tag) => allTags.add(tag));
  });
  recordTags.value = Array.from(allTags.values()).sort();
});

watch(password, (value) => {
  if (viewState.value !== VIEW_STATES.ONBOARDING) return;
  const result = assessPasswordStrength(value || '');
  passwordStrength.value = result.label;
  passwordHint.value = result.hint;
});

function refreshAccounts() {
  accounts.value = listAccounts();
  if (!accounts.value.length) {
    viewState.value = VIEW_STATES.ONBOARDING;
  } else if (!activeAccountId.value) {
    viewState.value = VIEW_STATES.SELECT;
  } else {
    viewState.value = unlocked.value ? VIEW_STATES.UNLOCKED : VIEW_STATES.LOCKED;
  }
}

function resetLockTimer() {
  if (!unlocked.value) return;
  if (lockTimer) clearTimeout(lockTimer);
  const timeoutMs = Math.max(1, lockTimeoutMinutes.value) * 60 * 1000;
  lockTimer = setTimeout(() => {
    lockMessage.value = 'Vault locked due to inactivity.';
    lockVault();
  }, timeoutMs);
}

function setupInactivityTracking() {
  const activityEvents = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
  activityEvents.forEach((event) => {
    window.addEventListener(event, resetLockTimer, { passive: true });
  });
}

function addField() {
  templateError.value = '';
  newTemplateFields.value.push({ id: crypto.randomUUID(), label: '', type: 'text' });
}

function removeField(index) {
  templateError.value = '';
  newTemplateFields.value.splice(index, 1);
}

async function unlock() {
  storeError.value = '';
  try {
    if (!activeAccount.value) {
      storeError.value = 'Select an account to unlock.';
      return;
    }
    store.value = await initSqliteStore(password.value, { dbName: activeAccount.value.db_name });
    templates.value = store.value.listTemplates().map(normalizeCategory);
    records.value = store.value.listRecords();
    mergeHistory.value = store.value.listMergeLogs();
    auditLog.value = store.value.listAuditLogs();
    await refreshRecords();
    unlocked.value = true;
    lockMessage.value = '';
    viewState.value = VIEW_STATES.UNLOCKED;
    resetLockTimer();
  } catch (err) {
    store.value = null;
    unlocked.value = false;
    viewState.value = VIEW_STATES.LOCKED;
    storeError.value = err?.message || 'Failed to initialize SQLite storage.';
  }
}

function beginCreateAccount() {
  onboardingError.value = '';
  accountName.value = '';
  password.value = '';
  passwordConfirm.value = '';
  viewState.value = VIEW_STATES.ONBOARDING;
}

async function submitOnboarding() {
  onboardingError.value = '';
  if (!accountName.value.trim()) {
    onboardingError.value = 'Account name is required.';
    return;
  }
  if (!password.value) {
    onboardingError.value = 'Password is required.';
    return;
  }
  const strength = assessPasswordStrength(password.value);
  if (strength.label === 'weak') {
    onboardingError.value = 'Password is too weak.';
    return;
  }
  if (password.value.length < 8) {
    onboardingError.value = 'Password must be at least 8 characters.';
    return;
  }
  if (password.value !== passwordConfirm.value) {
    onboardingError.value = 'Passwords do not match.';
    return;
  }
  const account = createAccount({ name: accountName.value.trim() });
  accounts.value = listAccounts();
  activeAccountId.value = account.id;
  await unlock();
}

function selectAccount(id) {
  activeAccountId.value = id;
  unlocked.value = false;
  store.value = null;
  viewState.value = VIEW_STATES.LOCKED;
}

function lockVault() {
  unlocked.value = false;
  store.value = null;
  password.value = '';
  passwordConfirm.value = '';
  rekeyCurrent.value = '';
  rekeyNext.value = '';
  rekeyConfirm.value = '';
  rekeyError.value = '';
  rekeySuccess.value = '';
  if (lockTimer) clearTimeout(lockTimer);
  viewState.value = activeAccountId.value ? VIEW_STATES.LOCKED : VIEW_STATES.SELECT;
}

function switchAccount() {
  lockVault();
  activeAccountId.value = '';
  viewState.value = VIEW_STATES.SELECT;
}

function loadPreset() {
  if (!store.value) {
    templateError.value = 'Unlock the vault to load presets.';
    return;
  }
  const preset = presets.find((p) => p.id === selectedPreset.value);
  if (!preset) return;
  const template = clonePresetTemplate(preset);
  store.value.addTemplate(template);
  templates.value = store.value.listTemplates().map(normalizeCategory);
  selectedPreset.value = '';
}

function createTemplate() {
  if (!store.value) {
    templateError.value = 'Unlock the vault to save templates.';
    return;
  }
  const fields = newTemplateFields.value
    .filter((f) => f.label.trim())
    .map((f) => ({ id: f.id, label: f.label.trim(), type: f.type }));
  if (!fields.length) return;
  if (templates.value.some((t) => t.name.toLowerCase() === newTemplateName.value.trim().toLowerCase())) {
    templateError.value = 'Template name already exists.';
    return;
  }
  const categoryPreset = presets.find((preset) => preset.id === newTemplateCategory.value);
  const category = categoryPreset
    ? { category_id: categoryPreset.id, category_name: categoryPreset.name }
    : { category_id: 'custom', category_name: 'Custom' };
  store.value.addTemplate({ name: newTemplateName.value.trim(), fields, source: 'custom', ...category });
  templates.value = store.value.listTemplates().map(normalizeCategory);
  newTemplateName.value = '';
  newTemplateFields.value = [{ id: crypto.randomUUID(), label: 'Name', type: 'text' }];
  newTemplateCategory.value = 'custom';
  templateError.value = '';
}

function startTemplateEdit(template) {
  templateEditError.value = '';
  templateEditId.value = template.id;
  editTemplateName.value = template.name;
  editTemplateFields.value = template.fields.map((field) => ({
    id: field.id,
    label: field.label,
    type: field.type,
  }));
}

function cancelTemplateEdit() {
  templateEditId.value = '';
  editTemplateName.value = '';
  editTemplateFields.value = [];
  templateEditError.value = '';
}

function addEditField() {
  editTemplateFields.value.push({
    id: crypto.randomUUID(),
    label: '',
    type: 'text',
  });
}

function removeEditField(index) {
  const field = editTemplateFields.value[index];
  if (!field) return;
  if (window.confirm(`Remove field \"${field.label || 'Unnamed'}\"?`)) {
    editTemplateFields.value.splice(index, 1);
  }
}

async function saveTemplateEdit() {
  if (!store.value) {
    templateEditError.value = 'Unlock the vault to edit templates.';
    return;
  }
  const name = editTemplateName.value.trim();
  if (!name) {
    templateEditError.value = 'Template name is required.';
    return;
  }
  const fields = editTemplateFields.value
    .filter((f) => f.label.trim())
    .map((f) => ({ id: f.id, label: f.label.trim(), type: f.type }));
  if (!fields.length) {
    templateEditError.value = 'Template must have at least one field.';
    return;
  }
  try {
    await store.value.updateTemplateAndMigrate(templateEditId.value, {
      name,
      fields,
    });
    templates.value = store.value.listTemplates().map(normalizeCategory);
    records.value = store.value.listRecords();
    auditLog.value = store.value.listAuditLogs();
    await refreshRecords();
    cancelTemplateEdit();
  } catch (err) {
    templateEditError.value = err?.message || 'Failed to update template.';
  }
}

async function saveRecord() {
  if (!activeTemplate.value) return;
  const payload = {};
  activeTemplate.value.fields.forEach((field) => {
    payload[field.id] = newRecord.value[field.id] || '';
  });
  const tags = tagInput.value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
  await store.value.addRecord(activeTemplate.value.id, payload, { tags });
  tagInput.value = '';
  newRecord.value = {};
  records.value = store.value.listRecords();
  auditLog.value = store.value.listAuditLogs();
  await refreshRecords();
}

async function refreshRecords() {
  const output = [];
  for (const record of records.value) {
    const values = await store.value.decryptRecord(record);
    const template = templates.value.find((t) => t.id === record.template_id);
    const labeledValues = {};
    if (template?.fields) {
      template.fields.forEach((field) => {
        labeledValues[field.label] = values[field.id] ?? '';
      });
    } else {
      Object.entries(values || {}).forEach(([key, value]) => {
        labeledValues[key] = value;
      });
    }
    output.push({
      id: record.id,
      template_id: record.template_id,
      created_at: record.created_at,
      values: labeledValues,
      category: template?.category_name || 'Custom',
      tags: record.tags || []
    });
  }
  recordViews.value = output;
}

function templateName(id) {
  return templates.value.find((t) => t.id === id)?.name || 'Unknown';
}

const filteredRecordViews = computed(() => {
  const filtered = filterRecords(recordViews.value, {
    query: searchQuery.value,
    templateId: selectedTemplateFilter.value,
    tag: tagFilter.value,
  });
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return filtered;
  return filtered.filter((record) => {
    return (
      templateName(record.template_id).toLowerCase().includes(q) ||
      Object.values(record.values || {})
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  });
});

function downloadJson() {
  exportError.value = '';
  exportReport.value = '';
  const json = store.value.exportJson();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'listthing-backup.json';
  a.click();
  URL.revokeObjectURL(url);
  exportReport.value = formatExportReport('JSON');
}

function safeFileName(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'listthing-vault';
  return trimmed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function downloadSqlite() {
  exportError.value = '';
  exportReport.value = '';
  if (!store.value) {
    exportError.value = 'Unlock the vault to download SQLite.';
    return;
  }
  try {
    const bytes = store.value.exportSqlite();
    const blob = new Blob([bytes], { type: 'application/x-sqlite3' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const name = safeFileName(activeAccount.value?.name);
    a.download = `${name}.sqlite`;
    a.click();
    URL.revokeObjectURL(url);
    exportReport.value = formatExportReport('SQLite');
  } catch (err) {
    exportError.value = err?.message || 'SQLite export failed.';
  }
}

async function importJson(event) {
  importError.value = '';
  importReport.value = '';
  exportReport.value = '';
  mergeError.value = '';
  mergePreview.value = null;
  const file = event.target.files[0];
  if (!file) return;
  const text = await file.text();
  try {
    const incoming = JSON.parse(text);
    pendingJson.value = incoming;
    mergePreview.value = dryRunMerge({
      mode: mergeStrategy.value,
      localTemplates: store.value.listTemplates(),
      localRecords: store.value.listRecords(),
      incomingTemplates: incoming.templates || [],
      incomingRecords: incoming.records || []
    });
    templateResolutions.value = buildTemplateResolutions(
      mergePreview.value.templateConflicts || [],
      mergeStrategy.value
    );
    recordResolutions.value = buildRecordResolutions(
      mergePreview.value.recordConflicts || [],
      mergeStrategy.value
    );
    importReport.value = 'JSON ready for merge preview.';
  } catch (err) {
    importError.value = err?.message || 'Import failed.';
  }
  event.target.value = '';
}

async function importSqliteFile(event) {
  importError.value = '';
  importReport.value = '';
  exportReport.value = '';
  if (!store.value) {
    importError.value = 'Unlock the vault to import SQLite.';
    return;
  }
  const file = event.target.files[0];
  if (!file) return;
  try {
    const buffer = await file.arrayBuffer();
    const result = await store.value.importSqlite(
      new Uint8Array(buffer),
      mergeStrategy.value
    );
    templates.value = store.value.listTemplates().map(normalizeCategory);
    records.value = store.value.listRecords();
    await refreshRecords();
    importReport.value = formatImportReport(result.report, 'SQLite');
  } catch (err) {
    importError.value = err?.message || 'SQLite import failed.';
  }
  event.target.value = '';
}

function formatImportReport(report, label) {
  if (!report) return '';
  const mode = report.mode || 'replace';
  const templatesAdded = report.templatesAdded ?? 0;
  const recordsAdded = report.recordsAdded ?? 0;
  const account = activeAccount.value?.name || 'Unknown account';
  return `${label} import (${mode}) for ${account}: ${templatesAdded} templates, ${recordsAdded} records.`;
}

function formatExportReport(label) {
  const account = activeAccount.value?.name || 'Unknown account';
  return `${label} export ready for ${account}.`;
}

function buildTemplateResolutions(conflicts, mode) {
  const defaultsToIncoming = mode === 'replace' || mode === 'keep-imported';
  const resolution = {};
  conflicts.forEach((conflict) => {
    resolution[conflict.template_id] = defaultsToIncoming ? 'incoming' : 'local';
  });
  return resolution;
}

function buildRecordResolutions(conflicts, mode) {
  const defaultsToIncoming = mode === 'replace' || mode === 'keep-imported';
  const resolution = {};
  conflicts.forEach((conflict) => {
    resolution[conflict.record_id] = defaultsToIncoming ? 'incoming' : 'local';
  });
  return resolution;
}

function updateTemplateResolution(id, value) {
  templateResolutions.value = { ...templateResolutions.value, [id]: value };
}

function updateRecordResolution(id, value) {
  recordResolutions.value = { ...recordResolutions.value, [id]: value };
}

async function applyJsonMerge() {
  mergeError.value = '';
  if (!pendingJson.value || !store.value) return;
  const mode = mergePreview.value?.mode || mergeStrategy.value;
  const meta = store.value.getMeta();
  const metaMatches =
    pendingJson.value?.meta?.salt_b64 === meta.salt_b64 &&
    JSON.stringify(pendingJson.value?.meta?.kdf_params) ===
      JSON.stringify(meta.kdf_params);
  if (!metaMatches) {
    mergeError.value = 'JSON merge requires matching crypto metadata.';
    return;
  }

  if (mode === 'keep-local') {
    importReport.value = formatImportReport(
      { mode, templatesAdded: 0, recordsAdded: 0 },
      'JSON'
    );
    store.value.addMergeLog({
      mode,
      templates_added: 0,
      records_added: 0,
      conflict_count: mergePreview.value?.templateConflicts?.length || 0,
      notes: 'JSON merge: keep-local',
    });
    mergeHistory.value = store.value.listMergeLogs();
    mergePreview.value = null;
    pendingJson.value = null;
    return;
  }

  if (mode === 'replace' || mode === 'keep-imported') {
    await store.value.applyMergedSnapshot(pendingJson.value);
    templates.value = store.value.listTemplates().map(normalizeCategory);
    records.value = store.value.listRecords();
    refreshRecords();
    importReport.value = formatImportReport(
      {
        mode,
        templatesAdded: templates.value.length,
        recordsAdded: records.value.length,
      },
      'JSON'
    );
    store.value.addMergeLog({
      mode,
      templates_added: templates.value.length,
      records_added: records.value.length,
      conflict_count: mergePreview.value?.templateConflicts?.length || 0,
      notes: 'JSON merge: replace',
    });
    mergeHistory.value = store.value.listMergeLogs();
    mergePreview.value = null;
    pendingJson.value = null;
    return;
  }

  const merged = resolveMerge({
    localSnapshot: {
      meta,
      templates: store.value.listTemplates(),
      records: store.value.listRecords(),
    },
    incomingSnapshot: pendingJson.value,
    templateChoices: templateResolutions.value,
    recordChoices: recordResolutions.value,
  });
  await store.value.applyMergedSnapshot(merged);
  templates.value = store.value.listTemplates().map(normalizeCategory);
  records.value = store.value.listRecords();
  refreshRecords();
  importReport.value = formatImportReport(
    {
      mode: 'resolved-merge',
      templatesAdded: merged.templates.length,
      recordsAdded: merged.records.length,
    },
    'JSON'
  );
  store.value.addMergeLog({
    mode: 'resolved-merge',
    templates_added: merged.templates.length,
    records_added: merged.records.length,
    conflict_count: mergePreview.value?.templateConflicts?.length || 0,
    notes: 'JSON merge: conflict resolution applied',
  });
  mergeHistory.value = store.value.listMergeLogs();
  mergePreview.value = null;
  pendingJson.value = null;
}

async function rekeyVault() {
  rekeyError.value = '';
  rekeySuccess.value = '';
  if (!store.value || !unlocked.value) {
    rekeyError.value = 'Unlock the vault before re-keying.';
    return;
  }
  if (!rekeyCurrent.value || !rekeyNext.value) {
    rekeyError.value = 'Current and new passwords are required.';
    return;
  }
  if (rekeyNext.value.length < 8) {
    rekeyError.value = 'New password must be at least 8 characters.';
    return;
  }
  if (rekeyNext.value !== rekeyConfirm.value) {
    rekeyError.value = 'New passwords do not match.';
    return;
  }
  try {
    await store.value.rekeyVault(rekeyCurrent.value, rekeyNext.value);
    rekeySuccess.value = 'Vault password updated.';
    rekeyCurrent.value = '';
    rekeyNext.value = '';
    rekeyConfirm.value = '';
  } catch (err) {
    rekeyError.value = err?.message || 'Re-key failed.';
  }
}

function openMergeDoc() {
  alert('Merge options: replace, keep local, keep imported, or append with new IDs. Field-level conflict resolution is a planned feature.');
}
</script>
