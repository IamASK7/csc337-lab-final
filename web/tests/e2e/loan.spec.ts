import { expect, test } from '@playwright/test';

test('student1 logs in, creates a loan, and sees it in the list', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fdashboard/);           // middleware protection

  await page.getByLabel('Username').fill('student1');
  await page.getByLabel('Password').fill('pass1234');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'My loans', level: 1 })).toBeVisible();

  const start = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  const end = new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10);
  await page.getByLabel('Equipment', { exact: true }).selectOption('eq-103');                    // Digital Multimeter
  await page.getByLabel('Start date').fill(start);
  await page.getByLabel('Return date').fill(end);
  const [response] = await Promise.all([
    page.waitForResponse(r => r.url().endsWith('/api/bookings') && r.request().method() === 'POST'),
    page.getByRole('button', { name: 'Request loan' }).click(),
  ]);
  expect(response.status()).toBe(201);
  const { data: loan } = await response.json();

  // the new loan, with the id the API gave it, is in the list after the refetch
  const row = page.getByTestId('loan-list').locator('li', { hasText: loan.id });
  await expect(row).toBeVisible();
  await expect(row).toContainText('Digital Multimeter');
  await expect(row).toContainText(`${start} to ${end}`);
  await expect(row).toContainText('pending');
  await expect(page.getByText('Asjad Saleh')).toBeVisible();                     // footer on the page
});
