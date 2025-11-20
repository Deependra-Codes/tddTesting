import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TodoList from '../components/TodoList';

function setup() {
  const user = userEvent.setup();
  window.localStorage.clear();
  render(<TodoList />);
  const input = screen.getByLabelText('New todo');
  const addButton = screen.getByText('Add');
  return { user, input, addButton };
}

it('adds todos and toggles them', async () => {
  const { user, input, addButton } = setup();

  await user.type(input, 'First');
  await user.click(addButton);

  await user.type(input, 'Second');
  await user.click(addButton);

  const items = screen.getAllByRole('listitem');
  expect(items).toHaveLength(2);

  const firstItem = items[0];
  const checkbox = within(firstItem).getByRole('checkbox');

  expect(checkbox).not.toBeChecked();
  await user.click(checkbox);
  expect(checkbox).toBeChecked();
});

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

it('shows a summary of todos', async () => {
  const { user, input, addButton } = setup();

  expect(screen.getByLabelText('todo-summary')).toHaveTextContent('No todos yet');

  await user.type(input, 'Do something');
  await user.click(addButton);

  expect(screen.getByLabelText('todo-summary')).toHaveTextContent('0/1 completed');
});
