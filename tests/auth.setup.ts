/**
 * Authenticate once per configured test account before UI projects and save browser storageState.
 * Implement the Admin sign-in steps once the Admin sign-in page object is mapped.
 *
 * @author Randhir Patel
 * @since 2026-12-15
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { test as setup } from '../fixtures/commonfixture';
import { getAuthFilePath, getConfiguredTestAccounts } from '../utils/testAccounts';

const environmentName = process.env.ADMIN_ENV ?? process.env.ENVIRONMENT ?? 'test';
const configuredAccounts = getConfiguredTestAccounts();

setup.use({ storageState: { cookies: [], origins: [] } });
setup.describe.configure({ mode: 'serial' });

const accountsToInitialise = configuredAccounts.length === 0 ? [{ id: 'user1' }] : configuredAccounts;

for (const account of accountsToInitialise) {
  const title =
    accountsToInitialise.length === 1
      ? 'Initialise browser storageState'
      : `Initialise ${account.id} browser storageState`;

  setup(title, { tag: ['@smoke', '@regression'] }, async () => {
    const authFile = getAuthFilePath(environmentName, account.id);
    mkdirSync(dirname(authFile), { recursive: true });
    writeFileSync(authFile, JSON.stringify({ cookies: [], origins: [] }));
  });
}
