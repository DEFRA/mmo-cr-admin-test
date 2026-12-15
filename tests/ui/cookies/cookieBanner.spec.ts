/**
 * Cookie consent banner tests for the Web Administration Portal.
 * Verify cookie banner content, Accept/Reject analytics cookies actions, View cookies link, and accessibility.
 *
 * @author Randhir Patel
 * @since 2026-12-15
 */
import { expect, test } from '../../../fixtures/commonfixture';

const cookieChoiceCases = [
  {
    actionName: 'Accept analytics cookies',
    selectChoice: async (signInPage: { acceptCookies: () => Promise<void>; rejectCookies: () => Promise<void> }) => {
      await signInPage.acceptCookies();
    }
  },
  {
    actionName: 'Reject analytics cookies',
    selectChoice: async (signInPage: { acceptCookies: () => Promise<void>; rejectCookies: () => Promise<void> }) => {
      await signInPage.rejectCookies();
    }
  }
] as const;

test.describe('Cookie banner', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test(
    'Displays the cookie banner with expected copy, buttons, View cookies link and passes WCAG 2.2 AA',
    { tag: ['@ui', '@smoke', '@cookieBanner'] },
    async ({ navigationFlow, signInPage }) => {
      await test.step('Open the portal without accepting cookies', async () => {
        await navigationFlow.openSignIn({ acceptCookies: false });
      });

      await test.step('Cookie banner displays expected heading, copy and controls', async () => {
        await expect(signInPage.cookieBanner.heading(), 'Cookie banner heading to be visible').toBeVisible();
        await expect(signInPage.cookieBanner.container(), 'Cookie banner to explain essential cookies').toContainText(
          'We use some essential cookies to make this service work.'
        );
        await expect(signInPage.cookieBanner.container(), 'Cookie banner to explain analytics cookies').toContainText(
          "We'd also like to use analytics cookies so we can understand how you use the service and make improvements."
        );
        await expect(
          signInPage.cookieBanner.acceptButton(),
          'Accept analytics cookies button to be visible'
        ).toBeVisible();
        await expect(
          signInPage.cookieBanner.rejectButton(),
          'Reject analytics cookies button to be visible'
        ).toBeVisible();
        await expect(signInPage.cookieBanner.viewCookiesLink(), 'View cookies link to be visible').toBeVisible();
        await expect(signInPage.cookieBanner.viewCookiesLink(), 'View cookies link to have an href').toHaveAttribute(
          'href',
          /cookies/i
        );
      });

      await test.step('Meets WCAG 2.2 AA accessibility standards with the cookie banner shown', async () => {
        await signInPage.expectNoAccessibilityViolations();
      });
    }
  );

  for (const { actionName, selectChoice } of cookieChoiceCases) {
    test(
      `Hides cookie choice buttons after selecting "${actionName}"`,
      { tag: ['@ui', '@regression', '@cookieBanner'] },
      async ({ navigationFlow, signInPage }) => {
        await test.step('Open the portal without accepting cookies', async () => {
          await navigationFlow.openSignIn({ acceptCookies: false });
        });

        await test.step(`Select "${actionName}"`, async () => {
          await selectChoice(signInPage);
        });

        await test.step('Accept and Reject cookie buttons are hidden', async () => {
          await expect(
            signInPage.cookieBanner.acceptButton(),
            'Accept analytics cookies button to be hidden'
          ).toBeHidden();
          await expect(
            signInPage.cookieBanner.rejectButton(),
            'Reject analytics cookies button to be hidden'
          ).toBeHidden();
        });
      }
    );
  }
});
