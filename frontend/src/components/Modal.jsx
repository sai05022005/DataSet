import { useEffect, useRef } from 'react';
import { Button } from './Button.jsx';

export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  return <dialog ref={ref} onClose={onClose} aria-labelledby="dialog-title">
    <div className="dialog-head">
      <h2 id="dialog-title">{title}</h2>
      <form method="dialog"><Button type="submit" kind="plain">Close</Button></form>
    </div>
    <div className="dialog-body">{children}</div>
  </dialog>;
}
