/**
 * Display the Admin home page.
 * Starter UI spec verifying the Admin landing page loads and meets accessibility standards.
 *
 * @author Randhir Patel
 * @since 2026-12-15
 */
import { expect, test } from '../../fixtures/commonfixture';

test.describe('Home page', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test(
    'Displays the Admin home page and meets WCAG 2.2 AA standards',
    { tag: ['@ui', '@smoke', '@homePage'] },
    async ({ navigationFlow, homePage }) => {
      await test.step('Open the Admin home page', async () => {
        await navigationFlow.openHomePage();
        await expect(homePage.pageHeading(), 'Main page heading to be visible').toBeVisible();
      });

      await test.step('Meets WCAG 2.2 AA accessibility standards', async () => {
        await homePage.expectNoAccessibilityViolations();
      });
    }
  );
});
