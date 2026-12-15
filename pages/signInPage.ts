import { type Locator } from '@playwright/test';
import { BasePage } from './shared/basePage';

/**
 * Sign in to the Web Administration Portal.
 * Provide sign-in controls, prototype guidance, and authentication submission.
 *
 * @author Randhir Patel
 * @since 2026-12-15
 */
export class SignInPage extends BasePage {
  public readonly pageHeading = (): Locator => this.page.getByRole('heading', { name: 'Sign in', exact: true });
  public readonly prototypeNotice = (): Locator =>
    this.page.getByText(
      'Use a test email address and password for this prototype. Do not use your real sign-in details.'
    );
  public readonly emailInput = (): Locator => this.page.getByLabel('Email address');
  public readonly passwordInput = (): Locator => this.page.getByLabel('Password');
  public readonly signInButton = (): Locator => this.page.getByRole('button', { name: 'Sign in' });

  async login(email: string, password: string): Promise<void> {
    await this.emailInput().fill(email);
    await this.passwordInput().fill(password);
    await this.signInButton().click();
  }
}
