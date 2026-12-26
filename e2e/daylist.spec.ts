import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('adds, completes, reloads, reopens, deletes, undoes and persists an empty list', async ({
  page,
}) => {
  const name = 'Prepare the release';
  const input = page.getByRole('textbox', { name: 'New task title' });
  const task = page.getByRole('checkbox', { name });
  const deleteTask = page.getByRole('button', { name: `Delete: ${name}` });
  const progress = page.getByRole('progressbar');

  await page.getByRole('button', { name: 'Add task', exact: true }).click();
  await expect(input).toBeFocused();
  await input.fill('   ');
  await input.press('Enter');
  await expect(page.getByRole('alert')).toHaveText('Enter a task title.');
  await input.fill(name);
  await page.getByRole('button', { name: 'Add task', exact: true }).click();
  await expect(task).not.toBeChecked();

  await task.check();
  await expect(progress).toHaveAttribute('aria-valuenow', '100');
  await page.reload();
  await expect(task).toBeChecked();
  await task.uncheck();
  await expect(progress).toHaveAttribute('aria-valuenow', '0');
  await deleteTask.click();
  await expect(task).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(task).toBeVisible();
  await deleteTask.click();
  await page.reload();
  await expect(page.getByText('Your list is clear')).toBeVisible();
  await expect(task).toHaveCount(0);
});

test('keeps tasks in both modes and restores the selected mode', async ({ page }) => {
  const input = page.getByRole('textbox', { name: 'New task title' });
  const title = 'Plan a walk';
  await input.fill(title);
  await input.press('Enter');

  const task = page.getByRole('checkbox', { name: title });
  const minimal = page.getByRole('button', { name: 'Minimal' });
  const studio = page.getByRole('button', { name: 'Studio' });
  await minimal.click();
  await expect(task).toBeVisible();
  await page.reload();
  await expect(minimal).toHaveAttribute('aria-pressed', 'true');
  await expect(task).toBeVisible();
  await studio.click();
  await page.reload();
  await expect(studio).toHaveAttribute('aria-pressed', 'true');
  await expect(task).toBeVisible();

  await input.fill('unbroken'.repeat(25));
  await input.press('Enter');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => window.innerWidth),
  );
});

test('opens without uncaught errors or failed local assets', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) errors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
  expect(
    await page.locator('.landscape img').evaluate((image: HTMLImageElement) => image.naturalWidth),
  ).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});
