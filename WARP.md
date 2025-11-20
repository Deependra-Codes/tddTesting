# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project overview

This repo is a small **Vite + React + TypeScript** application structured as a **TDD (Test-Driven Development) demo**. The app is intentionally simple and is primarily a vehicle for demonstrating tests and red → green → refactor workflows using:

- **Vitest** for unit and React component tests
- **@testing-library/react** + **user-event** + **jest-dom** for UI-level assertions
- **Playwright Test** for end-to-end (E2E) tests against the running Vite app

For a step-by-step TDD walkthrough (including example failing outputs and commit suggestions), see `TDD.md`.

## Tooling & common commands

All commands assume Node 18+ and npm.

### Install & dev server

- Install dependencies:
  - `npm install`
- Start dev server (Vite, default port `5173`):
  - `npm run dev`
- Build and preview production build:
  - `npm run build`
  - `npm run preview`  (serves on `http://localhost:5173`)

### Vitest (unit & component tests)

Vitest is configured via `vite.config.ts` using `vitest/config` with:

- `environment: 'jsdom'`
- `globals: true` (so `describe/it/expect` are global)
- `setupFiles: './vitest.setup.ts'` (registers `@testing-library/jest-dom`)

Key commands:

- Run tests in watch mode (primary TDD loop):
  - `npm test`
- Run tests once (CI-style):
  - `npm run test:ci`
- Run a single test **by name** (vitest `-t`):
  - `npm test -- -t "filters todos by active/completed"`
- Generate coverage:
  - `npm run coverage`

Tests live in `src/__tests__/` and use Testing Library queries (`getByRole`, `getByText`, `getByLabelText`, etc.).

### Playwright (E2E tests)

Playwright is configured in `playwright.config.ts` with:

- `testDir: './tests'`
- `baseURL: 'http://localhost:5173'`
- A single `chromium` project using `devices['Desktop Chrome']`

E2E specs live in `tests/`:

- `tests/counter.spec.ts` – counter increment + save flow
- `tests/todo.spec.ts` – add/toggle/filter todos

Commands:

1. Start the app (dev or preview) in one terminal:
   - `npm run dev`
   - **or**: `npm run build && npm run preview`
2. Run E2E tests from another terminal:
   - Headless: `npm run e2e`
   - Headed (UI visible): `npm run e2e:headed`
3. One-shot flow: build → preview → wait for server → Playwright:
   - `npm run start:preview-and-e2e`

### Linting / formatting

There are **no lint or format scripts** defined in `package.json` at this time. Before introducing ESLint/Prettier or similar tooling, consider how it interacts with the teaching/TDD focus of this repo.

## High-level architecture

### UI components

All React UI for the demo lives under `src/components/`.

#### `Counter` (`src/components/Counter.tsx`)

- Local state:
  - `count` (number, starts at 0)
  - `saving` (boolean, tracks async save in progress)
- Public surface:
  - Optional prop `saveCount?: SaveFn`, where `SaveFn = (count: number) => Promise<void>`
- Behavior:
  - Buttons: `+`, `-`, `Reset`, `Save`
    - `+` / `-` manipulate `count`
    - `Reset` sets `count` back to `0`
    - `Save` calls `saveCount(count)` if provided, and toggles `saving` while the promise resolves
  - While `saving` is true, the Save button label changes to `"Saving..."` and the button is disabled
  - The current `count` is rendered in an element with `data-testid="count"` so both Vitest and Playwright can assert on it
- Design intent:
  - `saveCount` is a deliberate **test seam**:
    - In unit/component tests, a `vi.fn` mock is injected to assert calls and drive async behavior
    - In production / demos, a concrete async implementation can be plugged in without changing the component logic

#### `TodoList` (`src/components/TodoList.tsx`)

- Types:
  - `Filter = 'all' | 'active' | 'completed'`
  - `Todo` with `{ id: string; text: string; completed: boolean }`
- Persistence helpers (module-local functions):
  - `loadTodos()` reads from `localStorage` under key `tdd-demo-todos`
    - Guarded with `typeof window === 'undefined'` to avoid blowing up in non-browser environments (Vitest / SSR)
    - Robust to parse errors and non-array data (falls back to `[]`)
  - `saveTodos(todos)` writes JSON to `localStorage`, also guarded by `typeof window === 'undefined'`
- Component state:
  - `todos: Todo[]` – initialized from `loadTodos()`
  - `filter: Filter` – one of `all | active | completed`
  - `newTodo: string` – controlled input value
- Effects:
  - `useEffect` writes the latest `todos` to `localStorage` via `saveTodos` whenever `todos` changes
- Behavior:
  - Adding todos:
    - Input is labeled `"New todo"` for Testing Library and Playwright
    - `handleAdd` trims text, ignores empty strings, appends a new todo with `crypto.randomUUID()` as `id`
  - Toggling todos:
    - `toggleTodo(id)` maps over `todos` and flips `completed` for the selected item
  - Filtering:
    - Derived `filteredTodos` via `filter` state:
      - `active` → only incomplete
      - `completed` → only complete
      - `all` → no filtering
    - Filter buttons set `filter` and expose `aria-pressed` for accessibility and tests
  - Summary line:
    - `completedCount` is derived from `todos`
    - Renders `<p aria-label="todo-summary">{summarizeTodos(todos.length, completedCount)}</p>`
    - Logic for the string is delegated to `summarizeTodos` in `src/utils/format.ts`
- Design intent:
  - State management, filtering, and persistence live in the component, while display-oriented string logic is pushed into reusable helpers
  - The ARIA labels and roles (`listitem`, `checkbox`, `todo-summary`) are intentionally chosen for Testing Library and Playwright to target behavior rather than implementation details

### Pure utilities

#### `src/utils/format.ts`

- `formatCount(count: number): string`
  - Pads positive numbers to two digits (`0 → "00"`, `5 → "05"`, `42 → "42"`)
  - Renders negative numbers with `-` followed by padded absolute value (`-1 → "-01"`)
- `summarizeTodos(total: number, completed: number): string`
  - If `total === 0`, returns `"No todos yet"`
  - Otherwise returns `"{completed}/{total} completed"`

These helpers are covered by unit tests in `src/__tests__/format.test.ts` and are also consumed by `TodoList` to keep presentational logic out of the component body.

### Test layout & strategy

#### Vitest + Testing Library (`src/__tests__`)

- Tests import from `@testing-library/react`, `@testing-library/user-event`, and `vitest` globals
- `vitest.setup.ts` imports `@testing-library/jest-dom` so matchers like `toBeInTheDocument` and `toHaveTextContent` are available

Files:

- `src/__tests__/Counter.test.tsx`
  - Verifies the counter starts at `0`, increments/decrements correctly, and resets to `0`
  - Tests async save behavior by injecting a `vi.fn` `save` function, clicking `Save`, asserting the `"Saving..."` label, then checking `save` was called with the final count
- `src/__tests__/TodoList.test.tsx`
  - Uses a `setup()` helper to render `TodoList` and provide `user`, `input`, and `addButton`
  - Covers:
    - Adding todos and toggling completion via checkbox
    - Active/completed filtering via the filter buttons
    - Summary text behavior (`"No todos yet"` and `"0/1 completed"` cases) via the `todo-summary` ARIA label
- `src/__tests__/format.test.ts`
  - Exercises `formatCount` and `summarizeTodos` in isolation, ensuring the string contract used by `TodoList` is stable

This layout is intended to:

- Keep component tests close to the components they exercise
- Use user-centric queries (role/text/label) instead of implementation details
- Provide small, focused pure-function tests for utility modules

#### Playwright E2E tests (`tests/`)

- `playwright.config.ts` sets:
  - `testDir: './tests'`
  - `baseURL: 'http://localhost:5173'`
  - A single Chromium-based project
- `tests/counter.spec.ts`:
  - Navigates to `/`, clicks `+` three times, asserts the `data-testid="count"` element shows `3`
  - Clicks `Save`, expects `"Saving..."` to briefly be visible and then not visible
- `tests/todo.spec.ts`:
  - Uses a small `addTodo(page, text)` helper that interacts via the `"New todo"` label and `Add` button
  - Drives the same flows as the component tests (add, toggle, filter) but from the full browser perspective

The E2E layer intentionally mirrors the component-level behavior to show how the same flows look at different testing levels.

### Config & TypeScript

- `vite.config.ts`
  - Uses `defineConfig` from `vitest/config` and `@vitejs/plugin-react-swc`
  - Embeds Vitest configuration under the `test` key with jsdom + globals + setup file
- `tsconfig.json`
  - `strict: true` with modern module/JSX settings
  - Includes: `src`, `vitest.setup.ts`, `playwright.config.ts`, and `tests` so both unit and E2E tests are typechecked

## How Warp should work in this repo

- When adding or changing behavior in `Counter` or `TodoList`, **drive changes from tests**:
  - Prefer adding/updating Vitest specs in `src/__tests__` first (red), then update components until they pass (green), then refactor while keeping tests green
  - Mirror important flows at both the component-test level and E2E (`tests/`) when it improves the TDD story
- Preserve and extend the existing **testing seams**:
  - Keep `Counter`'s `saveCount` prop as the primary injection point for async logic
  - Continue routing todo summary strings through `summarizeTodos` so string changes remain centralized and unit-testable
- Before concluding substantial edits, run at least:
  - `npm run test:ci`
  - `npm run e2e` (with the app running or via `npm run start:preview-and-e2e`) to verify the teaching/demo flows still work end-to-end.
