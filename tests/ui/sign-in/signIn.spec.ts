/**
 * Sign-in page tests for the Web Administration Portal.
 * Verify sign-in controls, input behaviour, responsive layout, and accessibility.
 *
 * @author Randhir Patel
 * @since 2026-12-15
 */
import { expect, test } from '../../../fixtures/commonfixture';
import { signInData } from '../../../test-data/testData';

test.describe('Admin sign-in', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test(
    'Displays the Web Administration Portal sign-in controls and meets WCAG 2.2 AA standards',
    { tag: ['@ui', '@smoke', '@signIn'] },
    async ({ navigationFlow, signInPage }) => {
      await test.step('Open the Sign in page and accept cookies', async () => {
        await navigationFlow.openSignIn();
      });

      await test.step('Displays the portal header, heading, guidance, sign-in controls and footer licence link', async () => {
        await expect(signInPage.header.portalTitle(), 'Portal header title to be visible').toBeVisible();
        await expect(signInPage.pageHeading(), 'Sign in heading to be visible').toBeVisible();
        await expect(signInPage.prototypeNotice(), 'Prototype notice to be visible').toBeVisible();
        await expect(signInPage.emailInput(), 'Email address input to be visible').toBeVisible();
        await expect(signInPage.passwordInput(), 'Password input to be visible').toBeVisible();
        await expect(signInPage.signInButton(), 'Sign in button to be visible').toBeVisible();
        await expect(
          signInPage.footer.licenceLink(),
          'Footer Open Government Licence link to be visible'
        ).toBeVisible();
      });

      await test.step('Meets WCAG 2.2 AA accessibility standards', async () => {
        await signInPage.expectNoAccessibilityViolations();
      });
    }
  );

  test(
    'Allows entering email address and password on the sign-in form',
    { tag: ['@ui', '@regression', '@signIn'] },
    async ({ navigationFlow, signInPage }) => {
      await test.step('Open the Sign in page and accept cookies', async () => {
        await navigationFlow.openSignIn();
      });

      await test.step('Enter an email address and password', async () => {
        await signInPage.emailInput().fill(signInData.sampleEmail);
        await signInPage.passwordInput().fill(signInData.samplePassword);
      });

      await test.step('Entered values are retained in the form fields', async () => {
        await expect(signInPage.emailInput(), 'Email input to retain entered value').toHaveValue(
          signInData.sampleEmail
        );
        await expect(signInPage.passwordInput(), 'Password input to retain entered value').toHaveValue(
          signInData.samplePassword
        );
      });
    }
  );

  test(
    'Displays the sign-in page without horizontal overflow on a 320px mobile screen',
    { tag: ['@ui', '@regression', '@signIn'] },
    async ({ navigationFlow, signInPage }) => {
      await test.step('Open the Sign in page at 320px width and accept cookies', async () => {
        await signInPage.setMobileViewport();
        await navigationFlow.openSignIn();
      });

      await test.step('Sign-in controls are visible without horizontal overflow', async () => {
        await expect(signInPage.emailInput(), 'Email address input to be visible').toBeVisible();
        await expect(signInPage.signInButton(), 'Sign in button to be visible').toBeVisible();
        await signInPage.expectNoHorizontalOverflow();
      });
    }
  );
});
