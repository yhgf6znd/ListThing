const ACCOUNTS_KEY = 'listthing_accounts_v1';

function nowIso() {
  return new Date().toISOString();
}

function loadAccounts() {
  const raw = localStorage.getItem(ACCOUNTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function listAccounts() {
  return loadAccounts();
}

export function createAccount({ name }) {
  const accounts = loadAccounts();
  const id = crypto.randomUUID();
  const account = {
    id,
    name,
    created_at: nowIso(),
    db_name: `listthing_${id}.sqlite`
  };
  accounts.push(account);
  saveAccounts(accounts);
  return account;
}

export function getAccount(id) {
  return loadAccounts().find((acct) => acct.id === id) || null;
}
