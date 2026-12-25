import { NOTE, bookWithDrShah, expect, expectSound, signInAs, test } from './helpers';

test('the whole journey: patient books, reception sees no health details, the clinician signs a note', async ({ page }) => {
  await signInAs(page, 'Amara Okafor');
  await bookWithDrShah(page);

  const replies: Promise<string>[] = [];
  const listen = (r: import('@playwright/test').Response) => { if (r.url().includes('/api/v1/')) replies.push(r.text()); };
  page.on('response', listen);
  await signInAs(page, 'Joanna Reeve');
  await page.getByRole('button', { name: /Amara Okafor/ }).click();
  await expect(page.getByLabel('Selected appointment')).toContainText('Online, 7 January');
  await expectSound(page);
  page.off('response', listen);
  const received = (await Promise.all(replies)).join();
  expect(received).toContain('Amara Okafor');
  expect(received).not.toContain(NOTE);

  await signInAs(page, 'Dr Priya Shah');
  await page.getByRole('button', { name: /Amara Okafor/ }).click();
  await expect(page.getByText(NOTE)).toBeVisible();
  await expect(page.getByText('Records from other clinics are not shown')).toBeVisible();
  await expect(page.getByText('Penicillin: rash')).toBeVisible();
  await page.getByRole('button', { name: 'Start consultation' }).click();
  await page.getByRole('button', { name: 'Sign note' }).click();
  await expect(page.getByText('Write a note before you sign it.')).toBeVisible();
  await expectSound(page);

  // Opening another patient saves the draft.
  await page.getByLabel('Consultation note').fill('Reviewed. Dizziness discussed.');
  await page.getByRole('button', { name: /Ruth Kelly/ }).click();
  await expect(page.getByRole('heading', { name: 'Ruth Kelly' })).toBeVisible();
  await page.getByRole('button', { name: /Amara Okafor/ }).click();
  await expect(page.getByLabel('Consultation note')).toHaveValue('Reviewed. Dizziness discussed.');

  // Signing straight after typing must not clash with the save that leaving the box triggers.
  await page.getByLabel('Consultation note').fill('Reviewed. Dizziness discussed. Blood pressure next week.');
  await page.getByRole('button', { name: 'Sign note' }).click();
  await expect(page.getByText('Signed by Dr Priya Shah, 7 January 2027')).toBeVisible();
  await expect(page.getByText('Blood pressure next week.')).toBeVisible();
});

test('a draft that cannot be saved is not lost by opening another patient', async ({ page }) => {
  await signInAs(page, 'Dr Priya Shah');
  await page.getByRole('button', { name: /Ruth Kelly/ }).click();
  await page.getByRole('button', { name: 'Start consultation' }).click();
  await page.route('**/consultation/note', (route) => route.abort());
  await page.getByLabel('Consultation note').fill('Important');
  await page.getByRole('button', { name: /Joseph Grant/ }).click();
  await expect(page.getByText('The note didn\'t save. Please try again.')).toBeVisible();
  await expect(page.getByLabel('Consultation note')).toHaveValue('Important');
  await page.unroute('**/consultation/note');
  await page.getByRole('button', { name: /Joseph Grant/ }).click();
  await expect(page.getByRole('heading', { name: 'Joseph Grant' })).toBeVisible();
});

test('reception marks an arrival, moves an appointment to another day, and cancels one', async ({ page }) => {
  await signInAs(page, 'Joanna Reeve');
  const panel = page.getByLabel('Selected appointment');
  await page.getByRole('button', { name: /Ruth Kelly/ }).click();
  await panel.getByRole('button', { name: 'Mark as arrived' }).click();
  await expect(page.getByText('Ruth Kelly marked as arrived.')).toBeVisible();

  await page.getByRole('button', { name: /Joseph Grant/ }).click();
  await panel.getByRole('button', { name: 'Move' }).click();
  await page.getByRole('button', { name: 'Next day' }).click();
  await page.getByRole('button', { name: 'Move to 11:40 with Dr Priya Shah' }).click();
  await expect(page.getByText('Joseph Grant moved to 11:40 on Friday 8 January.')).toBeVisible();
  await page.getByRole('button', { name: 'Today' }).click();
  await expect(page.getByRole('button', { name: /Farid Aziz/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Joseph Grant/ })).toHaveCount(0);

  await page.getByRole('button', { name: /Farid Aziz/ }).click();
  await panel.getByRole('button', { name: 'Cancel appointment' }).click();
  await panel.getByRole('button', { name: 'Yes, cancel it' }).click();
  await expect(page.getByText('Farid Aziz\'s appointment is cancelled.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Farid Aziz/ })).toHaveCount(0);
});

test('each person is kept to their own area', async ({ page }) => {
  await signInAs(page, 'Amara Okafor');
  for (const path of ['/reception', '/clinician']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: 'Who do you want to be?' })).toBeVisible();
  }
  await signInAs(page, 'Joanna Reeve');
  await page.goto('/clinician');
  await expect(page.getByRole('heading', { name: 'Who do you want to be?' })).toBeVisible();
});

test('staff screens still work in a phone browser', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signInAs(page, 'Joanna Reeve');
  await expect(page.getByRole('table')).toBeVisible();
  await expectSound(page);
  await signInAs(page, 'Dr Priya Shah');
  await page.getByRole('button', { name: /Ruth Kelly/ }).click();
  await expect(page.getByRole('heading', { name: 'Ruth Kelly' })).toBeVisible();
  await expectSound(page);
});
