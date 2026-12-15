/**
 * Reusable journeys for navigating through the Admin portal.
 *
 * @author Randhir Patel
 * @since 2026-12-15
 */
import { type HomePage } from '../../../pages/homePage';

export class NavigationFlow {
  constructor(
    private readonly pages: {
      homePage: HomePage;
    }
  ) {}

  async openHomePage(): Promise<void> {
    const { homePage } = this.pages;

    await homePage.goto('/');
    await homePage.expectOnPage();
  }
}
