/**
 * Authenticate once per configured test account before UI projects and save browser storageState.
 * Accepts cookies and signs in when credentials are configured in `.env`.
 *
 * @author Randhir Patel
 * @since 2026-12-15
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { expect, test as setup } from '../fixtures/commonfixture';
import { getAuthFilePath, getConfiguredTestAccounts } from '../utils/testAccounts';

const environmentName = process.env.ADMIN_ENV ?? process.env.ENVIRONMENT ?? 'test';
const configuredAccounts = getConfiguredTestAccounts();

setup.use({ storageState: { cookies: [], origins: [] } });
setup.describe.configure({ mode: 'serial' });

if (configuredAccounts.length === 0) {
  setup('Initialise browser storageState', { tag: ['@smoke', '@regression'] }, async () => {
    const authFile = getAuthFilePath(environmentName, 'user1');
    mkdirSync(dirname(authFile), { recursive: true });
    writeFileSync(authFile, JSON.stringify({ cookies: [], origins: [] }));
  });
} else {
  for (const account of configuredAccounts) {
    const title =
      configuredAccounts.length === 1
        ? 'Authenticate test user and save storageState'
        : `Authenticate ${account.id} and save storageState`;

    setup(title, { tag: ['@smoke', '@regression'] }, async ({ page, navigationFlow, signInPage }) => {
      setup.slow();
      const authFile = getAuthFilePath(environmentName, account.id);
      mkdirSync(dirname(authFile), { recursive: true });

      await navigationFlow.openSignIn();
      await signInPage.login(account.email, account.password);
      await expect(signInPage.pageHeading(), `Expected navigation away from Sign in for ${account.id}`).toBeHidden();
      await page.context().storageState({ path: authFile });
    });
  }
}
