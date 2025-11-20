import { describe, expect, it } from 'vitest';
import { formatCount, summarizeTodos } from '../utils/format';

describe('formatCount', () => {
  it('pads positive numbers to two digits', () => {
    expect(formatCount(0)).toBe('00');
    expect(formatCount(5)).toBe('05');
    expect(formatCount(42)).toBe('42');
  });

  it('handles negative numbers with leading minus', () => {
    expect(formatCount(-1)).toBe('-01');
  });
});

describe('summarizeTodos', () => {
  it('returns friendly message when there are no todos', () => {
    expect(summarizeTodos(0, 0)).toBe('No todos yet');
  });

  it('shows completed over total', () => {
    expect(summarizeTodos(3, 1)).toBe('1/3 completed');
  });
});
