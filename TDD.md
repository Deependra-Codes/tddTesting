# TDD Walkthrough: Vite + React + Vitest + Playwright

This repo is a small playground for practising **Test-Driven Development (TDD)** with:

- **Vitest** for unit and component tests
- **Playwright** for end-to-end tests

Below are two complete **red → green → refactor** cycles.

Run tests in watch mode while you work:

```bash
npm test
```

Or run a single test by name:

```bash
npm test -- -t "counter save behavior"
```

---

## Cycle 1 – Counter save behavior (component test)

### 1. Red – write a failing test

File: `src/__tests__/Counter.test.tsx`

We start by specifying the async save behavior:

```ts
it('calls saveCount and shows saving indicator', async () => {
  const user = userEvent.setup();
  const save = vi.fn(() => Promise.resolve());

  render(<Counter saveCount={save} />);

  await user.click(screen.getByText('+'));
  await user.click(screen.getByText('Save'));

  expect(screen.getByText('Saving...')).toBeInTheDocument();

  await Promise.resolve();

  expect(save).toHaveBeenCalledWith(1);
});
```

Run just this test:

```bash
npm test -- --run --dir src/__tests__ -t "calls saveCount and shows saving indicator"
```

Sample failing output (abridged):

```text
● calls saveCount and shows saving indicator

TypeError: Cannot read properties of undefined (reading 'saveCount')
```

### 2. Green – minimal implementation

We then implement the behavior in `src/components/Counter.tsx`:

```tsx
export function Counter({ saveCount }: { saveCount?: SaveFn }) {
  const [count, setCount] = useState(0);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!saveCount) return;
    setSaving(true);
    await saveCount(count);
    setSaving(false);
  };

  // ...render buttons and count...
}
```

Run tests again:

```bash
npm run test:ci
```

Sample passing output:

```text
✓ Counter.test.tsx > calls saveCount and shows saving indicator
✓ Counter.test.tsx > starts at 0 and increments/decrements and resets
```

### 3. Refactor – keep tests green

With tests passing, we can safely refactor:

- Tidy JSX layout
- Extract `SaveFn` type
- Improve button labels or accessibility

Then rerun tests:

```bash
npm run test:ci
```

Example commit messages:

- `git commit -m "test(counter): add failing spec for save behavior"`
- `git commit -m "feat(counter): implement saveCount to satisfy tests"`
- `git commit -m "refactor(counter): tidy counter component, keep tests green"`

---

## Cycle 2 – TodoList add + filter + summary (component + unit)

### 1. Red – failing tests for add & filter

File: `src/__tests__/TodoList.test.tsx`

```ts
it('filters todos by active/completed', async () => {
  const { user, input, addButton } = setup();

  await user.type(input, 'Task A');
  await user.click(addButton);
  await user.type(input, 'Task B');
  await user.click(addButton);

  const items = screen.getAllByRole('listitem');
  const firstCheckbox = within(items[0]).getByRole('checkbox');
  await user.click(firstCheckbox);

  await user.click(screen.getByText('Active'));
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  expect(screen.getByText('Task B')).toBeInTheDocument();

  await user.click(screen.getByText('Completed'));
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  expect(screen.getByText('Task A')).toBeInTheDocument();
});
```

Run it:

```bash
npm test -- --run --dir src/__tests__ -t "filters todos by active/completed"
```

Sample failing output:

```text
● filters todos by active/completed

Expected 1 received 0
  at expect(received).toHaveLength(1)
```

### 2. Green – implement TodoList behavior

We update `src/components/TodoList.tsx` to:

- Track `todos`, `filter`, and `newTodo` state
- Add items via an input + Add button
- Toggle `completed` via a checkbox
- Filter by all/active/completed
- Show a summary line using `summarizeTodos`

Run tests again:

```bash
npm run test:ci
```

Sample passing output:

```text
✓ TodoList.test.tsx > adds todos and toggles them
✓ TodoList.test.tsx > filters todos by active/completed
✓ TodoList.test.tsx > shows a summary of todos
```

### 3. Refactor + unit tests for utils

We can then factor out formatting into `src/utils/format.ts` and add unit tests:

```ts
it('shows completed over total', () => {
  expect(summarizeTodos(3, 1)).toBe('1/3 completed');
});
```

Run all tests:

```bash
npm run test:ci
```

Suggested commit messages:

- `git commit -m "test(todo): add failing specs for add + filter"`
- `git commit -m "feat(todo): implement TodoList interactions"`
- `git commit -m "refactor(todo): extract summarizeTodos helper"`

---

## Using Playwright for E2E TDD

You can also drive TDD at the E2E level with Playwright.

Example cycle:

1. Write a failing spec in `tests/counter.spec.ts` (e.g. expect the count to be `3` after 3 clicks).
2. Run it:

   ```bash
   npm run dev
   # in another terminal
   npm run e2e
   ```

3. Implement/fix UI logic in `Counter`.
4. Re-run `npm run e2e` until green.

This gives you confidence that the full stack (Vite build + React app) behaves correctly in the browser.
