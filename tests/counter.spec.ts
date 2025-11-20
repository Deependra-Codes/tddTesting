import { test, expect } from '@playwright/test';

test('counter increments and saves', async ({ page }) => {
  await page.goto('/');

  const plusButton = page.getByRole('button', { name: '+' });
  await plusButton.click();
  await plusButton.click();
  await plusButton.click();

  await expect(page.getByTestId('count')).toHaveText('3');

  await page.getByRole('button', { name: 'Save' }).click();

  const saving = page.getByText('Saving...');
  await expect(saving).toBeVisible();
  await expect(saving).not.toBeVisible({ timeout: 3000 });
});
