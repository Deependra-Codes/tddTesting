import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import Counter from '../components/Counter';

it('starts at 0 and increments/decrements and resets', async () => {
  const user = userEvent.setup();
  render(<Counter />);

  const count = screen.getByTestId('count');
  expect(count).toHaveTextContent('0');

  await user.click(screen.getByText('+'));
  await user.click(screen.getByText('+'));
  expect(count).toHaveTextContent('2');

  await user.click(screen.getByText('-'));
  expect(count).toHaveTextContent('1');

  await user.click(screen.getByText('Reset'));
  expect(count).toHaveTextContent('0');
});

it('calls saveCount and shows saving indicator', async () => {
  const user = userEvent.setup();
  let resolveSave: (() => void) | undefined;
  const save = vi.fn(
    () =>
      new Promise<void>((resolve) => {
        resolveSave = resolve;
      }),
  );

  render(<Counter saveCount={save} />);

  await user.click(screen.getByText('+'));
  await user.click(screen.getByText('Save'));

  expect(screen.getByText('Saving...')).toBeInTheDocument();

  resolveSave?.();
  await Promise.resolve();

  expect(save).toHaveBeenCalledWith(1);
});
