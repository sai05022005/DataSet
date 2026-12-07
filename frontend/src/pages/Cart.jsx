import { api } from '../api/client.js';
import { Button } from '../components/Button.jsx';
import { Feedback, Resource } from '../components/Feedback.jsx';
import { useAction } from '../hooks/useAction.js';
import { useResource } from '../hooks/useResource.js';
import { useRevision } from '../hooks/useRevision.js';
import { money } from '../utils/money.js';

export function Cart({ onCheckout }) {
  const [revision, refresh] = useRevision();
  const result = useResource('/cart', { auth: true, revision, emptyCart: true });
  const action = useAction();

  function changeItem(item, method, body) {
    action.run(async () => {
      await api('/cart/items/' + item.id, { method, body, auth: true });
      refresh();
    });
  }

  return <>
    <Feedback error={action.error} />
    <Resource result={result} onRetry={refresh}>{({ items }) => {
      if (!items.length) return <p className="empty">Your cart is empty.</p>;
      const total = items.reduce((sum, item) => sum + (item.product?.priceInPaise || 0) * item.quantity, 0);

      return <div className="stack">
        {items.map((item) => <div className="row" key={item.id}>
          <div><strong>{item.product?.name || 'Unavailable product'}</strong>
            {item.product && <p className="muted">{money(item.product.priceInPaise)} per pack</p>}
          </div>
          <div className="actions">
            <form onSubmit={(event) => {
              event.preventDefault();
              const quantity = Number(new FormData(event.currentTarget).get('quantity'));
              changeItem(item, 'PATCH', { quantity });
            }}>
              <label>Quantity<input key={item.quantity} name="quantity" type="number" min="1" max={Math.min(item.product?.inventoryCount ?? 100, 100)} defaultValue={item.quantity} required /></label>
              <Button type="submit" disabled={action.busy || !item.product?.isActive}>Update</Button>
            </form>
            <Button kind="plain danger" disabled={action.busy} aria-label={'Remove ' + (item.product?.name || 'item')} onClick={() => changeItem(item, 'DELETE')}>Remove</Button>
          </div>
        </div>)}
        <div className="row"><strong>Subtotal</strong><strong className="price">{money(total)}</strong></div>
        <Button kind="primary" disabled={action.busy} onClick={() => action.run(async () => {
          onCheckout(await api('/orders', { method: 'POST', auth: true }));
        })}>Place order</Button>
      </div>;
    }}</Resource>
  </>;
}
