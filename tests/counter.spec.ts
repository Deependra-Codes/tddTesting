import { test, expect } from '@playwright/test';

test('counter increments and saves', async ({ page }) => {
  await page.goto('/');

  await page.click('text=+');
  await page.click('text=+');
  await page.click('text=+');

  await expect(page.getByTestId('count')).toHaveText('3');

  await page.click('text=Save');

  const saving = page.getByText('Saving...');
  await expect(saving).toBeVisible();
  await expect(saving).not.toBeVisible({ timeout: 3000 });
});
