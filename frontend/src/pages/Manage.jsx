import { useState } from 'react';
import { api } from '../api/client.js';
import { Button } from '../components/Button.jsx';
import { Feedback, Resource } from '../components/Feedback.jsx';
import { Modal } from '../components/Modal.jsx';
import { useAction } from '../hooks/useAction.js';
import { useResource } from '../hooks/useResource.js';
import { useRevision } from '../hooks/useRevision.js';
import { money } from '../utils/money.js';
import { ProductForm } from '../forms/ProductForm.jsx';
import { CategoryForm } from '../forms/CategoryForm.jsx';
import { SupplierApplications } from '../components/SupplierApplications.jsx';

export function Manage({ user, products, refresh }) {
  const [editor, setEditor] = useState(null);
  const [notice, setNotice] = useState('');
  const [categoryRevision, refreshCategories] = useRevision();
  const categories = useResource('/categories', { auth: true, revision: categoryRevision });
  const action = useAction();
  const admin = user.role === 'admin';
  const categoryOptions = [...(categories.data ?? [])];
  const currentCategory = editor?.product?.category;
  if (currentCategory && !categoryOptions.some(({ id }) => id === currentCategory.id)) {
    categoryOptions.push(currentCategory);
  }

  return <section aria-labelledby="manage-title">
    <div className="section-heading"><h1 className="page-title" id="manage-title">{admin ? 'Admin dashboard' : 'My products'}</h1>
      <Button kind="primary" disabled={!categories.data?.length} onClick={() => setEditor({})}>New product</Button>
    </div>
    <p className="status" role="status">{notice}</p>
    <Resource result={categories} onRetry={refreshCategories}>{(data) => (
      data.length === 0 && <p className="muted">{admin ? 'Create a category to start adding products.' : 'An administrator must create a category before you can add products.'}</p>
    )}</Resource>
    {admin && <section className="panel"><h3>New category</h3>
      <CategoryForm onCreated={(category) => {
        refreshCategories();
        setNotice(category.name + ' created.');
      }} />
    </section>}
    {admin && <SupplierApplications />}
    <section className="panel">
      <h3>Active products</h3>
      <Feedback error={action.error} />
      <Resource result={products} onRetry={refresh}>{(data) => {
        const editable = data.filter((product) => admin || product.supplierId === user.id);
        return editable.length ? editable.map((product) => <div className="row" key={product.id}>
          <div><strong>{product.name}</strong><p className="muted">{product.sku} · {product.inventoryCount} in stock · {money(product.priceInPaise)}</p></div>
          <div className="actions">
            <Button disabled={!categories.data} onClick={() => setEditor({ product })}>Edit</Button>
            <Button kind="danger" disabled={action.busy} onClick={() => {
              if (!window.confirm('Deactivate ' + product.name + '?')) return;
              action.run(async () => {
                await api('/products/' + product.id, { method: 'DELETE', auth: true });
                setNotice(product.name + ' deactivated.');
                refresh();
              });
            }}>Deactivate</Button>
          </div>
        </div>) : <p className="empty">No active products to manage.</p>;
      }}</Resource>
    </section>
    {editor && <Modal title={editor.product ? 'Edit product' : 'New product'} onClose={() => setEditor(null)}>
      <ProductForm product={editor.product} categories={categoryOptions} onSave={(message) => {
        setNotice(message);
        setEditor(null);
        refresh();
      }} />
    </Modal>}
  </section>;
}
