import { describe, it, expect, beforeEach } from 'vitest';
import { listAccounts, createAccount, getAccount } from '../src/accounts';

beforeEach(() => {
  localStorage.clear();
});

describe('accounts', () => {
  it('creates and lists accounts', () => {
    const account = createAccount({ name: 'Primary' });

    const accounts = listAccounts();
    expect(accounts).toHaveLength(1);
    expect(accounts[0].id).toBe(account.id);
    expect(accounts[0].name).toBe('Primary');
  });

  it('retrieves accounts by id', () => {
    const account = createAccount({ name: 'Secondary' });

    const found = getAccount(account.id);
    expect(found).not.toBeNull();
    expect(found.name).toBe('Secondary');
  });
});
