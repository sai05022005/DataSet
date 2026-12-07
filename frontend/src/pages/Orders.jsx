import { useState } from 'react';
import { api } from '../api/client.js';
import { Button } from '../components/Button.jsx';
import { Feedback, Resource } from '../components/Feedback.jsx';
import { Modal } from '../components/Modal.jsx';
import { useAction } from '../hooks/useAction.js';
import { useResource } from '../hooks/useResource.js';
import { useRevision } from '../hooks/useRevision.js';
import { money } from '../utils/money.js';
import { OrderDetails } from './OrderDetails.jsx';

const transitions = { pending: ['paid', 'cancelled'], paid: ['fulfilled'] };

export function Orders({ user, onInventoryChanged }) {
  const [revision, refresh] = useRevision();
  const [selected, setSelected] = useState(null);
  const result = useResource('/orders', { auth: true, revision });
  const action = useAction();

  function changeOrder(id, endpoint, body) {
    action.run(async () => {
      await api('/orders/' + id + '/' + endpoint, { method: 'PATCH', auth: true, body });
      refresh();
      onInventoryChanged();
    });
  }

  return <section aria-labelledby="orders-title">
    <h1 className="page-title" id="orders-title">{user.role === 'admin' ? 'All orders' : 'My orders'}</h1>
    <div className="panel">
      <Feedback error={action.error} />
      <Resource result={result} onRetry={refresh}>{(orders) => orders.length ? orders.map((order) => (
        user.role === 'supplier'
          ? <div className="row" key={order.id}>
              <div><strong>{order.productName}</strong><p className="muted">{order.order?.orderNumber} · {order.quantity} packs</p></div>
              <span className="tag">{order.order?.status}</span><strong>{money(order.lineTotal)}</strong>
            </div>
          : <div className="row" key={order.id}>
              <div>
                <strong>{order.orderNumber}</strong>
                {order.customer && <p className="muted">{order.customer.name}</p>}
                <p className="muted">{new Date(order.createdAt).toLocaleDateString('en-IN')} · {money(order.totalAmount)}</p>
              </div>
              <span className="tag">{order.status}</span>
              <div className="actions">
                <Button onClick={() => setSelected(order.id)}>Details</Button>
                {user.role === 'customer' && order.status === 'pending' && <Button kind="danger" disabled={action.busy} onClick={() => {
                  if (window.confirm('Cancel order ' + order.orderNumber + '?')) changeOrder(order.id, 'cancel');
                }}>Cancel order</Button>}
                {user.role === 'admin' && transitions[order.status]?.length > 0 && <form onSubmit={(event) => {
                  event.preventDefault();
                  const status = new FormData(event.currentTarget).get('status');
                  if (status !== 'cancelled' || window.confirm('Cancel order ' + order.orderNumber + '?')) changeOrder(order.id, 'status', { status });
                }}>
                  <select name="status" aria-label={'New status for ' + order.orderNumber}>
                    {transitions[order.status].map((status) => <option value={status} key={status}>{status}</option>)}
                  </select>
                  <Button type="submit" disabled={action.busy}>Update</Button>
                </form>}
              </div>
            </div>
      )) : <p className="empty">No orders yet.</p>}</Resource>
    </div>
    {selected !== null && <Modal title="Order details" onClose={() => setSelected(null)}><OrderDetails id={selected} /></Modal>}
  </section>;
}
