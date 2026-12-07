import { Button } from './Button.jsx';

export function Feedback({ error }) {
  return error ? <p className="status" role="alert" data-error="true">{error}</p> : null;
}

export function Resource({ result, onRetry, children }) {
  if (result.loading) return <p className="empty" role="status">Loading…</p>;
  if (result.error) return <div className="empty"><Feedback error={result.error} /><Button onClick={onRetry}>Try again</Button></div>;
  return children(result.data);
}
