import { test, expect } from '@playwright/test';

test.describe('contact form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('#contact').scrollIntoViewIfNeeded();
  });

  test('renders required fields and submit action', async ({ page }) => {
    await expect(page.getByLabel('Name')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Message')).toBeVisible();
    await expect(page.getByRole('button', { name: /send message/i })).toBeVisible();
  });

  test('the contact form contains its labelled fields and submit button', async ({ page }) => {
    await page.route('**/api/contact', (route) => route.abort());
    const form = page.getByTestId('contact-us-form');

    await expect(form).toBeVisible();
    await expect(form.getByLabel('Name')).toBeVisible();
    await expect(form.getByLabel('Email')).toBeVisible();
    await expect(form.getByLabel('Company (optional)', { exact: true })).toBeVisible();
    await expect(form.getByLabel('Message')).toBeVisible();
    await expect(form.getByRole('button', { name: /send message/i })).toBeVisible();
  });

  test('invalid fields block an email request', async ({ page }) => {
    let sent = false;
    await page.route('**/api/contact', async (route) => {
      sent = true;
      await route.abort();
    });
    await page.getByLabel('Name').fill('Test User');
    await page.getByLabel('Email').fill('not-an-email');
    await page.getByLabel('Message').fill('This must never be sent');
    await page.getByRole('button', { name: /send message/i }).click();
    await expect(page.getByLabel('Email')).toBeFocused();
    expect(sent).toBe(false);
  });

  test('submits successfully with full payload and clears form', async ({ page }) => {
    let requestBody;

    await page.route('**/api/contact', async (route) => {
      requestBody = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      });
    });

    await page.getByLabel('Name').fill('Playwright User');
    await page.getByLabel('Email').fill('playwright@example.com');
    await page.getByLabel('Company (optional)', { exact: true }).fill('JB Labs');
    await page.getByLabel('Message').fill('Feature-scoped contact form test');
    await page.getByRole('button', { name: /send message/i }).click();

    await expect(page.getByText('Message Sent! 🚀', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /send message/i })).toBeEnabled();
    await expect(page.getByLabel('Name')).toHaveValue('');
    await expect(page.getByLabel('Email')).toHaveValue('');
    await expect(page.getByLabel('Company (optional)', { exact: true })).toHaveValue('');
    await expect(page.getByLabel('Message')).toHaveValue('');

    expect(requestBody).toEqual({
      name: 'Playwright User',
      email: 'playwright@example.com',
      company: 'JB Labs',
      message: 'Feature-scoped contact form test',
    });
  });

  test('submits successfully when optional company is omitted', async ({ page }) => {
    let requestBody;

    await page.route('**/api/contact', async (route) => {
      requestBody = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      });
    });

    await page.getByLabel('Name').fill('No Company User');
    await page.getByLabel('Email').fill('nocompany@example.com');
    await page.getByLabel('Message').fill('Submitting without optional company');
    await page.getByRole('button', { name: /send message/i }).click();

    await expect(page.getByText('Message Sent! 🚀', { exact: true })).toBeVisible();

    expect(requestBody).toEqual({
      name: 'No Company User',
      email: 'nocompany@example.com',
      company: '',
      message: 'Submitting without optional company',
    });
  });

  test('shows error toast and preserves form data when submission fails', async ({ page }) => {
    await page.route('**/api/contact', async (route) => {
      await route.fulfill({
        status: 503,
        contentType: 'text/html',
        body: '<h1>Service unavailable</h1>',
      });
    });

    await page.getByLabel('Name').fill('Failure Case');
    await page.getByLabel('Email').fill('failure@example.com');
    await page.getByLabel('Company (optional)', { exact: true }).fill('JB Labs');
    await page.getByLabel('Message').fill('Intentional failure path');
    await page.getByRole('button', { name: /send message/i }).click();

    await expect(
      page.getByText(
        'Failed to send message. Please try again or contact us directly at jb@jbresearchsolutions.com',
        { exact: true },
      ),
    ).toBeVisible();
    await expect(page.getByLabel('Name')).toHaveValue('Failure Case');
    await expect(page.getByLabel('Email')).toHaveValue('failure@example.com');
    await expect(page.getByLabel('Company (optional)', { exact: true })).toHaveValue('JB Labs');
    await expect(page.getByLabel('Message')).toHaveValue('Intentional failure path');
    await expect(page.getByRole('button', { name: /send message/i })).toBeEnabled();
  });
});
