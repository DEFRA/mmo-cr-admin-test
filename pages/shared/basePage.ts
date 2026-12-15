import AxeBuilder from '@axe-core/playwright';
import { errors, expect, type Locator, type Page } from '@playwright/test';
import { retryOnDnsFailure } from '../../utils/retry';

export const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Provide shared page-object functionality.
 * Includes common navigation, layout, viewport, summary-list and accessibility helpers.
 *
 * @author Randhir Patel
 * @since 2026-12-15
 */
export abstract class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Must be unique to the page so expectOnPage() proves which page is shown
  public abstract readonly pageHeading: () => Locator;

  public readonly cookieBanner = {
    container: (): Locator => this.page.locator('.govuk-cookie-banner'),
    heading: (): Locator => this.page.getByRole('heading', { name: 'Cookies on Web Administration Portal' }),
    acceptButton: (): Locator => this.page.getByRole('button', { name: 'Accept analytics cookies' }),
    rejectButton: (): Locator => this.page.getByRole('button', { name: 'Reject analytics cookies' }),
    viewCookiesLink: (): Locator => this.page.getByRole('link', { name: 'View cookies' }),
    hideMessageButton: (): Locator => this.page.getByRole('button', { name: 'Hide cookie message' })
  };

  public readonly header = {
    govukHeader: (): Locator => this.page.locator('.govuk-header.app-header, .govuk-header'),
    portalTitle: (): Locator => this.page.getByText('Web Administration Portal', { exact: true }),
    homeLink: (): Locator => this.page.getByRole('link', { name: 'Home', exact: true }),
    serviceNavigation: (): Locator => this.page.getByRole('region', { name: 'Service information' }),
    signOutButton: (): Locator =>
      this.page.getByRole('region', { name: 'Service information' }).getByRole('button', { name: 'Sign out' })
  };

  public readonly common = {
    backLink: (): Locator => this.page.getByRole('link', { name: 'Back', exact: true }),
    saveAndContinueButton: (): Locator => this.page.getByRole('button', { name: 'Save and continue' }),
    phaseBanner: (): Locator => this.page.locator('.govuk-phase-banner'),
    errorSummary: (): Locator => this.page.locator('.govuk-error-summary'),
    errorMessage: (): Locator => this.page.locator('.govuk-error-message')
  };

  public readonly mainContent = (): Locator => this.page.locator('main');
  public readonly phaseBanner = (): Locator => this.common.phaseBanner();
  public readonly hint = (): Locator => this.page.locator('.govuk-hint');
  public readonly errorSummary = (): Locator => this.common.errorSummary();
  public readonly errorMessage = (): Locator => this.common.errorMessage();
  public readonly errorSummaryLinks = (): Locator => this.errorSummary().locator('.govuk-error-summary__list a');

  public readonly footer = {
    footerMeta: (): Locator => this.page.locator('.govuk-footer__meta'),
    licenceLink: (): Locator =>
      this.page.getByRole('contentinfo').getByRole('link', { name: 'Open Government Licence v3.0' }),
    copyrightLink: (): Locator => this.page.getByRole('contentinfo').getByRole('link', { name: 'Crown copyright' }),
    feedbackLink: (): Locator => this.page.getByRole('contentinfo').getByRole('link', { name: 'Feedback' }),
    privacyPolicyLink: (): Locator => this.page.getByRole('contentinfo').getByRole('link', { name: 'Privacy policy' }),
    accessibilityStatementLink: (): Locator =>
      this.page.getByRole('contentinfo').getByRole('link', { name: 'Accessibility Statement' })
  };

  async goto(url: string) {
    await retryOnDnsFailure(() => this.page.goto(url, { waitUntil: 'load' }));
  }

  async goBack() {
    await this.page.goBack();
  }

  async reload() {
    await this.page.reload();
  }

  async setViewportSize(width: number, height: number) {
    await this.page.setViewportSize({ width, height });
  }

  async setMobileViewport(width = 320, height = 568) {
    await this.setViewportSize(width, height);
  }

  async expectNoHorizontalOverflow() {
    const hasHorizontalOverflow = await this.page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHorizontalOverflow, 'Page should not overflow horizontally').toBe(false);
  }

  public readonly htmlRoot = (): Locator => this.page.locator('html');
  public readonly mainHeading = (): Locator => this.page.getByRole('heading', { level: 1 });

  async pressKey(key: string) {
    await this.page.keyboard.press(key);
  }

  async tabUntilFocused(target: Locator, maxTabs = 20) {
    const tabKey = this.page.context().browser()?.browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab';
    for (let tab = 0; tab < maxTabs && !(await target.evaluate((el) => el === document.activeElement)); tab++) {
      await this.pressKey(tabKey);
    }
    await expect(target, 'Target to be focused').toBeFocused();
  }

  async acceptCookies() {
    const acceptButton = this.cookieBanner.acceptButton();
    try {
      await acceptButton.click({ timeout: 3000 });
    } catch (error) {
      // The banner is only shown before a choice is saved, so a timeout means there is nothing to accept
      if (!(error instanceof errors.TimeoutError)) {
        throw error;
      }
    }
  }

  async rejectCookies() {
    await this.cookieBanner.rejectButton().click();
  }

  async hideCookieMessage() {
    await this.cookieBanner.hideMessageButton().click();
  }

  async clickSaveAndContinue() {
    await this.common.saveAndContinueButton().click();
  }

  protected summaryRowIn(scope: Locator, key: string | RegExp): Locator {
    return scope
      .locator('.govuk-summary-list__row')
      .filter({ has: this.page.locator('.govuk-summary-list__key', { hasText: key }) });
  }

  protected summaryValueIn(scope: Locator, key: string | RegExp): Locator {
    return this.summaryRowIn(scope, key).locator('.govuk-summary-list__value');
  }

  protected async textOf(locator: Locator): Promise<string> {
    return (await locator.textContent())?.trim() ?? '';
  }

  async expectTitle(title: string | RegExp) {
    await expect(this.page, `Page to have title ${title}`).toHaveTitle(title);
  }

  /** HTTP status of the link's destination after redirects; used for external links that cannot be page objects. */
  async linkDestinationStatus(link: Locator): Promise<number> {
    const href = await link.getAttribute('href');
    if (!href) throw new Error('Link has no href');
    const response = await this.page.request.get(new URL(href, this.page.url()).toString());
    return response.status();
  }

  async expectOnPage() {
    await expect(this.pageHeading(), `${this.constructor.name} heading to be visible`).toBeVisible();
  }

  /**
   * Assert the current page has no WCAG 2.2 AA accessibility violations.
   */
  async expectNoAccessibilityViolations(options: { exclude?: string[] } = {}) {
    let builder = new AxeBuilder({ page: this.page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']);
    for (const selector of options.exclude ?? []) {
      builder = builder.exclude(selector);
    }
    const results = await builder.analyze();
    expect(results.violations, 'Expected no WCAG 2.2 AA accessibility violations').toEqual([]);
  }
}

export abstract class DateInputPage extends BasePage {
  public readonly dayInput = (): Locator => this.page.getByLabel('Day');
  public readonly monthInput = (): Locator => this.page.getByLabel('Month');
  public readonly yearInput = (): Locator => this.page.getByLabel('Year');
  public override readonly errorSummary = (): Locator => this.page.getByRole('alert');
  public readonly errorSummaryLink = (): Locator => this.errorSummary().getByRole('link');

  async enterDate(day: string, month: string, year: string) {
    await this.dayInput().fill(day);
    await this.monthInput().fill(month);
    await this.yearInput().fill(year);
  }

  async enterDateFrom(date: Date) {
    await this.enterDate(String(date.getDate()), String(date.getMonth() + 1), String(date.getFullYear()));
  }
}

/**
 * Shared Yes/No radio selection base for binary journey screens.
 */
export abstract class YesNoPage extends BasePage {
  protected get yesLabel(): string {
    return 'Yes';
  }

  protected get noLabel(): string {
    return 'No';
  }

  public readonly yesRadio = (): Locator => this.page.getByLabel(this.yesLabel, { exact: true });
  public readonly noRadio = (): Locator => this.page.getByLabel(this.noLabel, { exact: true });

  protected async selectYesNo(yes: boolean): Promise<void> {
    await (yes ? this.yesRadio() : this.noRadio()).check();
  }
}

/**
 * Shared multi-checkbox removal screen.
 */
export abstract class RemoveSelectionPage extends BasePage {
  public readonly continueButton = (): Locator => this.page.getByRole('button', { name: 'Continue', exact: true });

  public readonly allCheckboxes = (): Locator => this.page.locator('main').getByRole('checkbox');

  protected abstract itemCheckbox(name: string): Locator;

  protected async checkItems(...names: string[]): Promise<void> {
    for (const name of names) {
      const checkboxes = this.itemCheckbox(name);
      await expect(checkboxes.first(), `Checkbox for "${name}" to be visible`).toBeVisible();
      const count = await checkboxes.count();
      for (let index = 0; index < count; index++) {
        await checkboxes.nth(index).check();
      }
    }
  }

  async checkAllItems(): Promise<number> {
    const checkboxes = this.allCheckboxes();
    const count = await checkboxes.count();
    for (let index = 0; index < count; index++) {
      await checkboxes.nth(index).check();
    }
    return count;
  }

  async clickContinue(): Promise<void> {
    await this.continueButton().click();
  }
}
