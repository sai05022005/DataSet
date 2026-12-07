import { useRef, useState } from 'react';

export function useAction() {
  const active = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function run(action) {
    if (active.current) return;
    active.current = true;
    setError('');
    setBusy(true);
    try {
      await action();
    } catch (failure) {
      setError(failure.message);
    } finally {
      active.current = false;
      setBusy(false);
    }
  }
  return { busy, error, run };
}
