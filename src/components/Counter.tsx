import React, { useState } from 'react';

export type SaveFn = (count: number) => Promise<void>;

export function Counter({ saveCount }: { saveCount?: SaveFn }) {
  const [count, setCount] = useState(0);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!saveCount) return;
    setSaving(true);
    await saveCount(count);
    setSaving(false);
  };

  return (
    <div>
      <h2>Counter</h2>
      <div data-testid="count">{count}</div>
      <button onClick={() => setCount((c) => c + 1)}>+</button>
      <button onClick={() => setCount((c) => c - 1)}>-</button>
      <button onClick={() => setCount(0)}>Reset</button>
      <button onClick={handleSave} disabled={saving}>
        {saving ? 'Saving...' : 'Save'}
      </button>
    </div>
  );
}

export default Counter;
