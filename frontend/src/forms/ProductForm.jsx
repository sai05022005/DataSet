import { api } from '../api/client.js';
import { Button } from '../components/Button.jsx';
import { Feedback } from '../components/Feedback.jsx';
import { useAction } from '../hooks/useAction.js';

export function ProductForm({ product, categories, onSave }) {
  const action = useAction();
  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const body = Object.fromEntries(fields);
    for (const key of ['priceInPaise', 'inventoryCount', 'unitsPerItem', 'categoryId']) body[key] = Number(body[key]);
    action.run(async () => {
      await api(product ? '/products/' + product.id : '/products', { method: product ? 'PATCH' : 'POST', auth: true, body });
      onSave(product ? 'Product updated.' : 'Product created.');
    });
  }
  return <form className="stack" onSubmit={submit}>
    <Feedback error={action.error} />
    <div className="fields">
      <label>Product name<input name="name" defaultValue={product?.name} required /></label>
      <label>SKU<input name="sku" defaultValue={product?.sku} required /></label>
      <label className="full">Description<textarea name="description" rows="3" defaultValue={product?.description} required /></label>
      <label>Price in paise<input name="priceInPaise" type="number" min="0" defaultValue={product?.priceInPaise} required /></label>
      <label>Stock quantity<input name="inventoryCount" type="number" min="0" defaultValue={product?.inventoryCount ?? 0} required /></label>
      <label>Units per pack<input name="unitsPerItem" type="number" min="1" defaultValue={product?.unitsPerItem ?? 1} required /></label>
      <label>Unit type<input name="unitType" defaultValue={product?.unitType} placeholder="e.g. pieces" required /></label>
      <label>Category<select name="categoryId" defaultValue={product?.categoryId ?? ''} required>
        <option value="" disabled>Select a category</option>
        {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select></label>
    </div>
    <div className="actions"><Button kind="primary" type="submit" disabled={action.busy}>{product ? 'Save product' : 'Create product'}</Button></div>
  </form>;
}
