import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

export function useResource(path, { auth = false, revision = 0, emptyCart = false } = {}) {
  const [result, setResult] = useState({ path: null });
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api(path, { auth, signal: controller.signal }).then((data) => {
      setResult({ path, revision, data });
    }).catch((error) => {
      if (controller.signal.aborted) return;
      if (emptyCart && error.code === 'CART_NOT_FOUND') setResult({ path, revision, data: { items: [] } });
      else setResult({ path, revision, error: error.message });
    });
    return () => controller.abort();
  }, [path, auth, revision, emptyCart]);
  return result.path === path && result.revision === revision ? result : { loading: Boolean(path) };
}
