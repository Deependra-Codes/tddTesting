import { test, expect } from '@playwright/test';

const addTodo = async (page, text: string) => {
  const input = page.getByLabel('New todo');
  await input.fill(text);
  await page.getByText('Add').click();
};

test('add, toggle, and filter todos', async ({ page }) => {
  await page.goto('/');

  await addTodo(page, 'Learn Vitest');
  await addTodo(page, 'Learn Playwright');

  const items = page.getByRole('listitem');
  await expect(items).toHaveCount(2);

  const firstCheckbox = items.nth(0).getByRole('checkbox');
  await firstCheckbox.check();

  await page.getByRole('button', { name: 'Active' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await expect(page.getByText('Learn Playwright')).toBeVisible();

  await page.getByRole('button', { name: 'Completed' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await expect(page.getByText('Learn Vitest')).toBeVisible();
});
