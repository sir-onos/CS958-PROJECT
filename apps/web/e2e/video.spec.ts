import type { Browser } from '@playwright/test';
import { bookWithDrShah, expect, expectSound, signInAs, test } from './helpers';

/** Opens a second person in their own browser window. */
async function anotherPerson(browser: Browser, name: string) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await signInAs(page, name);
  return page;
}

// No LiveKit server runs in these tests, so calls use the practice supplier.
test('the patient waits, the clinician starts the call, and both move to the phone when video fails', async ({ page, browser }) => {
  await signInAs(page, 'Amara Okafor');
  await bookWithDrShah(page);
  await page.getByRole('link', { name: 'See my appointments' }).click();
  await page.getByRole('link', { name: 'Go to video call' }).click();
  await expect(page.getByText('Demonstration only')).toBeVisible();
  await expectSound(page);
  await page.getByRole('button', { name: 'I\'m ready' }).click();
  await expect(page.getByText('Waiting for Dr Priya Shah')).toBeVisible();

  const clinician = await anotherPerson(browser, 'Dr Priya Shah');
  await clinician.getByRole('button', { name: /Amara Okafor/ }).click();
  await expect(clinician.getByRole('button', { name: 'Start video call' })).toHaveCount(0);
  await clinician.getByRole('button', { name: 'Start consultation' }).click();
  await clinician.getByRole('button', { name: 'Start video call' }).click();

  for (const who of [page, clinician]) {
    await expect(who.getByText('Practice call')).toBeVisible();
    await expect(who.getByText('Practice only')).toBeVisible();
    await expect.poll(() => who.getByLabel('Your own video').evaluate((v: HTMLVideoElement) => v.videoWidth)).toBeGreaterThan(0);
    await expectSound(who);
  }
  await clinician.getByRole('button', { name: 'Mute microphone' }).click();
  await expect(clinician.getByRole('button', { name: 'Unmute microphone' })).toBeVisible();

  // The note stays usable during the call.
  await clinician.getByLabel('Consultation note').fill('Seen by video.');
  await clinician.getByRole('button', { name: 'Phone instead' }).click();
  await expect(clinician.getByRole('link', { name: 'Call Amara Okafor on 020 7946 0105' })).toBeVisible();
  await expect(page.getByText('Dr Priya Shah will phone you')).toBeVisible();
  await expect(page.locator('video')).toHaveCount(0);
  await expectSound(page);
  await expectSound(clinician);

  await clinician.getByRole('button', { name: 'Sign note' }).click();
  await expect(clinician.getByText('Signed by Dr Priya Shah')).toBeVisible();
  await expect(page.getByText('The call has ended')).toBeVisible();
  await clinician.context().close();
});
