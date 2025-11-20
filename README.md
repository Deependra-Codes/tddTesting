# Vite + React TDD Demo (Vitest + Playwright)

This project is a small, self-contained **Vite + React + TypeScript** app designed to demo
**Test-Driven Development (TDD)** using:

- **Vitest** for unit and component tests
- **@testing-library/react** + **user-event** for UI interactions
- **Playwright Test** for end-to-end (E2E) tests

The app itself is intentionally simple so the focus stays on tests and the
**red → green → refactor** workflow.

---

## Getting started

### Prerequisites

- Node.js 18+ recommended
- npm (comes with Node)

### Install dependencies

```bash
npm install
```

### Run the dev server

```bash
npm run dev
```

Then open: http://localhost:5173

### Build and preview

```bash
npm run build
npm run preview -- --port 5173
```

---

## Vitest (unit & component tests)

Run tests in watch mode:

```bash
npm test
```

Run tests once (CI-style):

```bash
npm run test:ci
```

Run a single test by name:

```bash
npm test -- -t "filters todos by active/completed"
```

Generate coverage:

```bash
npm run coverage
```

### What is covered

- `src/utils/format.ts` – small pure helpers with unit tests
- `src/components/Counter.tsx` – component tests for increment/decrement and async save
- `src/components/TodoList.tsx` – component tests for add, toggle, filter, and summary

Testing uses:

- `@testing-library/react`
- `@testing-library/user-event`
- `@testing-library/jest-dom`

---

## Playwright (E2E tests)

Playwright tests live under `tests/`:

- `tests/counter.spec.ts` – clicks the Counter, checks the count, and verifies saving UI
- `tests/todo.spec.ts` – adds todos, toggles them, and verifies filters

### Running E2E tests

First, start the app (dev or preview):

```bash
npm run dev
# or
npm run build
npm run preview -- --port 5173
```

Then, in another terminal:

```bash
npm run e2e
```

For headed mode (debugging):

```bash
npm run e2e:headed
```

### One-shot preview + E2E

This script builds the app, starts preview, waits for it to be ready, and then runs Playwright:

```bash
npm run start:preview-and-e2e
```

---

## App overview

The UI has two main parts:

### Counter

- Displays a `count` value starting at `0`.
- Buttons: **+**, **-**, **Reset**, and **Save**.
- `Save` triggers an async `saveCount(count)` function and shows a `"Saving..."` indicator
  while the save is in progress.

### TodoList

- Add todo items via an input and **Add** button.
- Toggle each item as completed using a checkbox.
- Filter buttons: **All**, **Active**, **Completed**.
- Shows a small summary line like `"1/3 completed"`.
- Persists todos to `localStorage` (simple JSON, easy to mock).

---

## TDD guide

A step-by-step TDD walkthrough (including sample failing/passing outputs) is in:

- [`TDD.md`](./TDD.md)

It covers two full cycles:

1. Counter async save behavior (component test)
2. Todo add + filter + summary (component + unit tests)

Use it as a script for a short (20–30 min) demo or workshop.

---

## Extending the demo

Ideas for further TDD practice:

- Add a new feature to the Counter (e.g. custom step size) starting from a failing test.
- Add due dates or tags to todos and filter by them.
- Introduce a fake API layer and use `msw` to mock requests in both Vitest and Playwright.

---

## Useful links

- Vitest – https://vitest.dev/
- Playwright – https://playwright.dev/
- Testing Library – https://testing-library.com/docs/react-testing-library/intro/
- Vite – https://vitejs.dev/
