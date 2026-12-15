import { devices, expect, type APIRequestContext, type Page, test as base } from '@playwright/test';
import { allure } from 'allure-playwright';
import { HomePage } from '../pages/homePage';
import { SignInPage } from '../pages/signInPage';
import { HealthApi } from '../services/health.api';
import { NavigationFlow } from '../tests/ui/helpers/navigationFlow';
import { withSteps } from '../utils/withSteps';
import {
  ensureAuthStorageFile,
  getAuthFilePath,
  getNamedTestAccount,
  getTestAccount,
  type TestAccount
} from '../utils/testAccounts';

const pageObject =
  <T>(PageObjectClass: new (page: Page) => T) =>
  async ({ page }: { page: Page }, use: (pageObject: T) => Promise<void>) => {
    await use(new PageObjectClass(page));
  };

type AdminSessionFixtures = {
  // When true, emulates a mobile device viewport, touch support, and user agent (e.g. test.use(mobile))
  isMobileView: boolean;
  // Optional named test account from .env (e.g. test.use(user1)); defaults to worker parallelIndex account
  testUser: string | undefined;
  // Records environment/project parameters for Allure reports
  allureContext: void;
};

type CommonFixtures = AdminSessionFixtures & {
  testAccount: TestAccount | undefined;
  homePage: HomePage;
  signInPage: SignInPage;
  navigationFlow: NavigationFlow;
  healthApi: HealthApi;
};

export const user = (userId: string) => ({ testUser: userId }) as const;
export const user1 = user('user1');
export const user2 = user('user2');
export const user3 = user('user3');
export const user4 = user('user4');
export const mobile = { isMobileView: true } as const;

const getMobileDevice = (browserName: string) =>
  browserName === 'webkit' ? devices['iPhone 17 Pro'] : devices['Pixel 10 Pro XL'];

export const test = base.extend<CommonFixtures>({
  isMobileView: [false, { option: true }],
  viewport: async ({ viewport, isMobileView, browserName }, use) => {
    await use(isMobileView ? getMobileDevice(browserName).viewport : viewport);
  },
  hasTouch: async ({ hasTouch, isMobileView, browserName }, use) => {
    await use(isMobileView ? getMobileDevice(browserName).hasTouch : hasTouch);
  },
  isMobile: async ({ isMobile, isMobileView, browserName }, use) => {
    await use(isMobileView && browserName !== 'firefox' ? getMobileDevice(browserName).isMobile : isMobile);
  },
  deviceScaleFactor: async ({ deviceScaleFactor, isMobileView, browserName }, use) => {
    await use(isMobileView ? getMobileDevice(browserName).deviceScaleFactor : deviceScaleFactor);
  },
  userAgent: async ({ userAgent, isMobileView, browserName }, use) => {
    await use(isMobileView ? getMobileDevice(browserName).userAgent : userAgent);
  },
  testUser: [undefined, { option: true }],
  storageState: async ({ testUser }, use, testInfo) => {
    const environmentName = process.env.ADMIN_ENV ?? process.env.ENVIRONMENT ?? 'test';
    const accountId = testUser ?? getTestAccount(testInfo.parallelIndex)?.id ?? 'user1';
    const authFile = getAuthFilePath(environmentName, accountId);
    ensureAuthStorageFile(authFile);
    await use(authFile);
  },
  testAccount: async ({ testUser }, use, testInfo) => {
    const account = testUser ? getNamedTestAccount(testUser) : getTestAccount(testInfo.parallelIndex);
    await use(account);
  },
  allureContext: [
    async ({}, use, testInfo) => {
      await allure.parameter('Environment', process.env.ADMIN_ENV ?? process.env.ENVIRONMENT ?? 'test');
      await allure.parameter('Project', testInfo.project.name);
      await use();
    },
    { auto: true }
  ],
  page: async ({ page }, use, testInfo) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedResponses: string[] = [];

    page.on('console', (message) => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      }
    });
    page.on('pageerror', (error) => {
      pageErrors.push(error.stack ?? error.message);
    });
    page.on('response', (response) => {
      if (response.status() >= 400) {
        failedResponses.push(`${response.status()} ${response.request().method()} ${response.url()}`);
      }
    });

    await use(page);

    if (testInfo.status !== testInfo.expectedStatus) {
      await allure.parameter('Failed URL', page.url());
      if (consoleErrors.length > 0) {
        await testInfo.attach('Console errors', {
          body: consoleErrors.join('\n'),
          contentType: 'text/plain'
        });
      }
      if (pageErrors.length > 0) {
        await testInfo.attach('Uncaught page errors', {
          body: pageErrors.join('\n\n'),
          contentType: 'text/plain'
        });
      }
      if (failedResponses.length > 0) {
        await testInfo.attach('HTTP error responses (4xx/5xx)', {
          body: failedResponses.join('\n'),
          contentType: 'text/plain'
        });
      }
    }
  },
  navigationFlow: async ({ homePage, signInPage }, use) => {
    await use(withSteps(new NavigationFlow({ homePage, signInPage })));
  },
  homePage: pageObject(HomePage),
  signInPage: pageObject(SignInPage),
  healthApi: async ({ request }: { request: APIRequestContext }, use) => {
    await use(new HealthApi(request));
  }
});

export { expect };
