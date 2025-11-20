export function formatCount(count: number): string {
  if (count < 0) return `-${Math.abs(count).toString().padStart(2, '0')}`;
  return count.toString().padStart(2, '0');
}

export function summarizeTodos(total: number, completed: number): string {
  if (total === 0) return 'No todos yet';
  return `${completed}/${total} completed`;
}
