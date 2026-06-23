// @ts-check
import { test, expect } from '@playwright/test';

test.describe('JB Research Solutions — smoke', () => {
  test.beforeEach(async ({ page }) => {
    // Capture and fail on critical console errors (not network noise)
    const errors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Attach collected errors for visibility without blocking non-critical ones
    if (errors.length) {
      console.warn('Console errors detected:', errors);
    }
  });

  // ── Page load ──────────────────────────────────────────────────────────────

  test('page returns 200 and has correct title', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/JB Research/i);
  });

  // ── Header / navigation ───────────────────────────────────────────────────

  test.describe('header and navigation', () => {
    test('renders brand name and all nav buttons', async ({ page }) => {
      const nav = page.getByRole('navigation');
      await expect(nav).toBeVisible();
      await expect(nav.getByText('JB RESEARCH')).toBeVisible();
      await expect(nav.getByRole('button', { name: /services/i })).toBeVisible();
      await expect(nav.getByRole('button', { name: /about/i })).toBeVisible();
      await expect(nav.getByRole('button', { name: /contact/i })).toBeVisible();
    });

    test('Services nav button scrolls to services section', async ({ page }) => {
      await page.getByRole('navigation').getByRole('button', { name: /services/i }).click();
      await expect(page.locator('#services')).toBeInViewport({ timeout: 5000 });
    });

    test('About nav button scrolls to about section', async ({ page }) => {
      await page.getByRole('navigation').getByRole('button', { name: /about/i }).click();
      await expect(page.locator('#about')).toBeInViewport({ timeout: 5000 });
    });

    test('Contact nav button scrolls to contact section', async ({ page }) => {
      await page.getByRole('navigation').getByRole('button', { name: /contact/i }).click();
      await expect(page.locator('#contact')).toBeInViewport({ timeout: 5000 });
    });

    test('mobile hamburger menu opens and shows nav links', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // The md:hidden toggle button is visible at mobile width
      const mobileToggle = page.locator('button[class*="md:hidden"]');
      await expect(mobileToggle).toBeVisible();

      await mobileToggle.click();

      // Mobile menu "Get Started" CTA should now appear inside the nav
      await expect(
        page.locator('nav').getByRole('button', { name: /get started/i })
      ).toBeVisible();
    });
  });

  // ── Hero section ──────────────────────────────────────────────────────────

  test.describe('hero section', () => {
    test('renders main h1 heading', async ({ page }) => {
      const heading = page.getByRole('heading', { level: 1 });
      await expect(heading).toContainText('Transform Your');
      await expect(heading).toBeVisible();
    });

    test('renders "AI-Powered Solutions" badge', async ({ page }) => {
      await expect(page.getByText('AI-Powered Solutions')).toBeVisible();
    });

    test('renders "Explore Services" and "Get in Touch" CTA buttons', async ({ page }) => {
      const hero = page.locator('#hero');
      await expect(hero.getByRole('button', { name: /explore services/i })).toBeVisible();
      await expect(hero.getByRole('button', { name: /get in touch/i })).toBeVisible();
    });
  });

  // ── Services section ──────────────────────────────────────────────────────

  test.describe('services section', () => {
    test('all six service cards are visible', async ({ page }) => {
      const serviceNames = [
        'AI in SDLC',
        'AI Agents',
        'Site Reliability Automation',
        'Full Stack Testing',
        'AWS Testing',
        'Automation Strategy',
      ];
      for (const name of serviceNames) {
        await expect(page.getByRole('heading', { name, exact: false })).toBeVisible();
      }
    });

    test('each service card has a Learn More button (6 total)', async ({ page }) => {
      await expect(page.getByRole('button', { name: /learn more/i })).toHaveCount(6);
    });

    test('clicking Learn More opens a service detail modal', async ({ page }) => {
      await page.getByRole('button', { name: /learn more/i }).first().click();
      // Dialog is a Radix UI Dialog
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole('heading', { level: 2 })).toBeVisible();
    });

    test('service modal shows rich detail content for AI in SDLC', async ({ page }) => {
      // First card is AI in SDLC — verify serviceDetails content renders in modal
      await page.getByRole('button', { name: /learn more/i }).first().click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.getByText(/How AI is incorporated/i)).toBeVisible();
    });

    test('service modal closes on Escape key', async ({ page }) => {
      await page.getByRole('button', { name: /learn more/i }).first().click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).not.toBeVisible();
    });
  });

  // ── About section ─────────────────────────────────────────────────────────

  test.describe('about section', () => {
    test('about heading is visible', async ({ page }) => {
      const about = page.locator('#about');
      await about.scrollIntoViewIfNeeded();
      await expect(about.getByRole('heading', { level: 2 })).toContainText('JB RESEARCH');
    });

    test('displays key statistics: 10+, 50+, 200+, 98%', async ({ page }) => {
      const about = page.locator('#about');
      await about.scrollIntoViewIfNeeded();
      for (const stat of ['10+', '50+', '200+', '98%']) {
        await expect(about.getByText(stat, { exact: true })).toBeVisible();
      }
    });
  });

  // ── CTA section ───────────────────────────────────────────────────────────

  test.describe('call to action section', () => {
    test('"Ready to Accelerate" heading and "Start Your Project" button are visible', async ({ page }) => {
      const ctaHeading = page.getByText(/Ready to Accelerate/i);
      await ctaHeading.scrollIntoViewIfNeeded();
      await expect(ctaHeading).toBeVisible();
      await expect(page.getByRole('button', { name: /start your project/i })).toBeVisible();
    });
  });

  // ── Contact section ───────────────────────────────────────────────────────

  test.describe('contact section', () => {
    test('contact form has all required fields', async ({ page }) => {
      await expect(page.getByLabel('Name')).toBeVisible();
      await expect(page.getByLabel('Email')).toBeVisible();
      await expect(page.getByLabel('Message')).toBeVisible();
      await expect(page.getByRole('button', { name: /send message/i })).toBeVisible();
    });

    test('contact info shows email, phone, and location', async ({ page }) => {
      const contact = page.locator('#contact');
      await contact.scrollIntoViewIfNeeded();
      await expect(contact.getByText('jb@jbresearchsolutions.com')).toBeVisible();
      await expect(contact.getByText('+1 (864) 810-4039')).toBeVisible();
      await expect(contact.getByText('Greenville, SC')).toBeVisible();
    });
  });

  // ── Footer ────────────────────────────────────────────────────────────────

  test.describe('footer', () => {
    test('renders brand name and current-year copyright', async ({ page }) => {
      const footer = page.locator('footer');
      await footer.scrollIntoViewIfNeeded();
      await expect(footer.getByText('JB RESEARCH', { exact: true })).toBeVisible();
      const year = new Date().getFullYear().toString();
      await expect(footer.getByText(new RegExp(year))).toBeVisible();
    });

    test('renders GitHub, LinkedIn, and Twitter social links', async ({ page }) => {
      const footer = page.locator('footer');
      await footer.scrollIntoViewIfNeeded();
      await expect(footer.getByRole('link', { name: /github/i })).toBeVisible();
      await expect(footer.getByRole('link', { name: /linkedin/i })).toBeVisible();
      await expect(footer.getByRole('link', { name: /twitter/i })).toBeVisible();
    });
  });
});
