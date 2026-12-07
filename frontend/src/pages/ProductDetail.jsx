import { useState } from 'react';
import { api } from '../api/client.js';
import { Button } from '../components/Button.jsx';
import { Feedback, Resource } from '../components/Feedback.jsx';
import { ProductImage } from '../components/ProductImage.jsx';
import { useAction } from '../hooks/useAction.js';
import { useResource } from '../hooks/useResource.js';
import { money } from '../utils/money.js';

export function ProductDetail({ id, user, onAccount, onAdded }) {
  const [revision, setRevision] = useState(0);
  const result = useResource('/products/' + id, { revision });
  const action = useAction();
  return <Resource result={result} onRetry={() => setRevision(revision + 1)}>
    {(product) => <div className="stack">
      <ProductImage product={product} />
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <p className="muted">{product.unitsPerItem} {product.unitType} per pack · SKU {product.sku}</p>
      {product.supplier && <p className="muted">Supplied by {product.supplier.name}</p>}
      <p><strong className="price">{money(product.priceInPaise)}</strong> · {product.isActive && product.inventoryCount ? product.inventoryCount + ' in stock' : 'Unavailable'}</p>
      <Feedback error={action.error} />
      {!user && product.isActive && product.inventoryCount > 0 && <Button kind="primary" onClick={onAccount}>Sign in to add to cart</Button>}
      {user?.role === 'customer' && product.isActive && product.inventoryCount > 0 && <form className="row" onSubmit={(event) => {
        event.preventDefault();
        const quantity = Number(new FormData(event.currentTarget).get('quantity'));
        action.run(async () => {
          await api('/cart/items', { method: 'POST', auth: true, body: { productId: id, quantity } });
          onAdded(product.name);
        });
      }}>
        <label>Quantity<input name="quantity" type="number" min="1" max={Math.min(100, product.inventoryCount)} defaultValue="1" required /></label>
        <Button kind="primary" type="submit" disabled={action.busy}>Add to cart</Button>
      </form>}
    </div>}
  </Resource>;
}
