import { Resource } from '../components/Feedback.jsx';
import { useResource } from '../hooks/useResource.js';
import { useRevision } from '../hooks/useRevision.js';
import { money } from '../utils/money.js';

export function OrderDetails({ id }) {
  const [revision, refresh] = useRevision();
  const order = useResource('/orders/' + id, { auth: true, revision });
  return <Resource result={order} onRetry={refresh}>{(data) => <div className="stack">
    <h3>{data.orderNumber}</h3>
    <span className="tag">{data.status}</span>
    {data.customer && <p className="muted">{data.customer.name} · {data.customer.email}</p>}
    {data.items.map((item) => <div className="row" key={item.id}>
      <div><strong>{item.productName}</strong><p className="muted">{item.quantity} × {money(item.unitPrice)}</p></div>
      <strong>{money(item.lineTotal)}</strong>
    </div>)}
    <div className="row"><strong>Total</strong><strong>{money(data.totalAmount)}</strong></div>
  </div>}</Resource>;
}
