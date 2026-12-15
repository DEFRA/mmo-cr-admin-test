import { type Locator } from '@playwright/test';
import { BasePage } from './shared/basePage';

/**
 * Starter page object for the Admin home page.
 * Update locators once the Admin UI pages are mapped.
 *
 * @author Randhir Patel
 * @since 2026-12-15
 */
export class HomePage extends BasePage {
  public readonly pageHeading = (): Locator => this.mainHeading();
}
