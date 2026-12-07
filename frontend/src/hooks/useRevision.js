import { useState } from 'react';

export function useRevision() {
  const [revision, setRevision] = useState(0);
  return [revision, () => setRevision((value) => value + 1)];
}
