/**
 * Reusable journeys for navigating through the Admin portal.
 *
 * @author Randhir Patel
 * @since 2026-12-15
 */
import { type HomePage } from '../../../pages/homePage';
import { type SignInPage } from '../../../pages/signInPage';

export class NavigationFlow {
  constructor(
    private readonly pages: {
      homePage: HomePage;
      signInPage: SignInPage;
    }
  ) {}

  async openHomePage(): Promise<void> {
    const { homePage } = this.pages;

    await homePage.goto('/');
    await homePage.acceptCookies();
    await homePage.expectOnPage();
  }

  async openSignIn(options: { acceptCookies?: boolean } = {}): Promise<void> {
    const { signInPage } = this.pages;

    await signInPage.goto('/sign-in');
    if (options.acceptCookies ?? true) {
      await signInPage.acceptCookies();
    }
    await signInPage.expectOnPage();
  }
}
