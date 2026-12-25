import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';

/** The mock API, or the Java API when playwright.java.config.ts says so. */
export const API = process.env.E2E_API ?? 'http://127.0.0.1:4110';
export const NOTE = 'Fewer headaches, but dizzy in the mornings';

/** Starts each test with fresh data, and fails it if the page logs an error. */
export const test = base.extend<{ clean: void }>({
  clean: [async ({ page, request }, use) => {
    expect((await request.post(`${API}/demo/reset`)).ok()).toBe(true);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await use();
    expect(errors).toEqual([]);
  }, { auto: true }],
});
export { expect };

export async function signInAs(page: Page, name: string) {
  await page.goto('/');
  await page.getByRole('button', { name }).click();
  await expect(page.getByRole('link', { name: 'Switch person' })).toBeVisible();
}

export async function answerUntilTime(page: Page) {
  await page.getByRole('link', { name: 'Book an appointment' }).click();
  await page.getByRole('button', { name: 'None of these, continue' }).click();
  await page.getByRole('radio', { name: 'Follow-up' }).check();
  await page.getByRole('radio', { name: 'Video' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
}

export async function bookWithDrShah(page: Page, time = '10:20') {
  await answerUntilTime(page);
  await page.getByRole('button', { name: `${time} with Dr Priya Shah` }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('What would you like to talk about?').fill(NOTE);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Book appointment' }).click();
  await expect(page.getByRole('heading', { name: 'You\'re booked' })).toBeVisible();
}

/** Automated accessibility rules, and no sideways scrolling. */
export async function expectSound(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
}
