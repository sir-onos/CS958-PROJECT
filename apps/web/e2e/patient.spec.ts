import { MOCK_API, NOTE, answerUntilTime, bookWithDrShah, expect, expectSound, signInAs, test } from './helpers';

test('a patient books, sees it with their other clinic\'s appointment, and moves it', async ({ page }) => {
  await signInAs(page, 'Amara Okafor');
  await expectSound(page);
  await bookWithDrShah(page);
  await page.getByRole('link', { name: 'See my appointments' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(2);
  await expect(page.getByRole('listitem').first()).toContainText('10:20, video');
  await expect(page.getByRole('listitem').last()).toContainText('Riverside Physio');

  await page.getByRole('link', { name: 'Change the time' }).click();
  await page.getByRole('button', { name: '11:00 with Dr Priya Shah' }).click();
  await page.getByRole('button', { name: 'Move to 11:00 on Thursday 7 January' }).click();
  await expect(page.getByRole('listitem').first()).toContainText('11:00, video');
});

test('every booking step is accessible and fits the screen', async ({ page }) => {
  await signInAs(page, 'Amara Okafor');
  await page.getByRole('link', { name: 'Book an appointment' }).click();
  await expect(page.getByRole('heading', { name: 'Do you need help now?' })).toBeVisible();
  await expectSound(page);
  await page.getByRole('button', { name: 'None of these, continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Choose a kind of appointment')).toBeVisible();
  await expectSound(page);
  await page.getByRole('radio', { name: 'Routine' }).check();
  await page.getByRole('radio', { name: 'Phone' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: '09:00 with' }).or(page.getByRole('button', { name: '11:00 with Dr Tom Adeyemi' })).first().click();
  await expectSound(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expectSound(page);
  await page.getByRole('button', { name: 'Skip this' }).click();
  await expect(page.getByText('No note added')).toBeVisible();
  await expectSound(page);
});

test('somebody else takes the time first: the answers are kept and another time can be chosen', async ({ page, request }) => {
  await signInAs(page, 'Amara Okafor');
  await answerUntilTime(page);
  await page.getByRole('button', { name: '10:20 with Dr Priya Shah' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('What would you like to talk about?').fill(NOTE);
  await page.getByRole('button', { name: 'Continue' }).click();

  const ben = { authorization: 'Bearer demo-ben' };
  const clinics = await (await request.get(`${MOCK_API}/api/v1/patient/clinics`, { headers: ben })).json();
  const free = await (await request.get(`${MOCK_API}/api/v1/patient/clinics/${clinics[0].id}/availability`, { headers: ben })).json();
  const slot = free.days[0].clinicians[0].slots.find((s: { startsAt: string }) => s.startsAt.includes('T10:20'));
  const taken = await request.post(`${MOCK_API}/api/v1/patient/appointments`, {
    headers: { ...ben, 'idempotency-key': crypto.randomUUID() }, data: { slotId: slot.id, kind: 'routine', channel: 'phone' },
  });
  expect(taken.status()).toBe(201);

  await page.getByRole('button', { name: 'Book appointment' }).click();
  await expect(page.getByText('That time has just been taken')).toBeVisible();
  await expect(page.getByRole('button', { name: '10:20 with Dr Priya Shah' })).toHaveCount(0);
  await page.getByRole('button', { name: '11:00 with Dr Priya Shah' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByLabel('What would you like to talk about?')).toHaveValue(NOTE);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Book appointment' }).click();
  await expect(page.getByRole('heading', { name: 'You\'re booked' })).toBeVisible();
});

test('a lost reply does not book twice', async ({ page }) => {
  await signInAs(page, 'Amara Okafor');
  let lost = false;
  await page.route('**/api/v1/patient/appointments', async (route) => {
    if (route.request().method() !== 'POST' || lost) return route.fallback();
    lost = true;
    await route.fetch(); // the booking is made, but the patient never hears back
    await route.abort();
  });
  await answerUntilTime(page);
  await page.getByRole('button', { name: '10:20 with Dr Priya Shah' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Skip this' }).click();
  await page.getByRole('button', { name: 'Book appointment' }).click();
  await expect(page.getByText('You won\'t be booked twice')).toBeVisible();
  await page.getByRole('button', { name: 'Book appointment' }).click();
  await expect(page.getByRole('heading', { name: 'You\'re booked' })).toBeVisible();
  await page.getByRole('link', { name: 'See my appointments' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(2);
});

test('something urgent is sent to the phone, and the browser\'s Back button works', async ({ page }) => {
  await signInAs(page, 'Amara Okafor');
  await page.getByRole('link', { name: 'Book an appointment' }).click();
  await page.getByRole('button', { name: 'None of these, continue' }).click();
  await page.getByRole('radio', { name: 'Something urgent' }).check();
  await expect(page.getByRole('link', { name: 'Call the clinic: 020 7946 0182' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0);
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Do you need help now?' })).toBeVisible();
});
