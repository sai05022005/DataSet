import { useState } from 'react';
import { Button } from '../components/Button.jsx';
import { Resource } from '../components/Feedback.jsx';
import { ProductImage } from '../components/ProductImage.jsx';
import { money } from '../utils/money.js';
import '../styles/catalog.css';

function CatalogList({ products, openProduct }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const categories = [...new Map(products.filter((product) => product.category)
    .map((product) => [product.category.id, product.category.name])).entries()]
    .sort((a, b) => a[1].localeCompare(b[1]));
  const query = search.trim().toLowerCase();
  const visible = products.filter((product) =>
    (!category || String(product.categoryId) === category) &&
    [product.name, product.sku].some((value) => value.toLowerCase().includes(query)));

  return <>
    <div className="catalog-head">
      <div><h2>Products</h2><p className="muted" aria-live="polite">{visible.length} {visible.length === 1 ? 'product' : 'products'}</p></div>
      <div className="filters">
        <input type="search" aria-label="Search by product name or SKU" placeholder="Search products or SKU" value={search} onChange={(event) => setSearch(event.target.value)} />
        <select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">All categories</option>
          {categories.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </div>
    </div>
    {visible.length ? <div className="grid">
      {visible.map((product) => <article className="card" key={product.id}>
        <ProductImage product={product} />
        <div className="card-body">
          {product.category && <span className="tag">{product.category.name}</span>}
          <h3>{product.name}</h3>
          <p className="muted">{product.unitsPerItem} {product.unitType} per pack</p>
          <div className="card-facts"><span className="price">{money(product.priceInPaise)}</span><span className="muted">{product.inventoryCount ? 'In stock' : 'Out of stock'}</span></div>
          <div className="actions"><Button onClick={() => openProduct(product.id)} aria-label={'View ' + product.name}>View product</Button></div>
        </div>
      </article>)}
    </div> : <p className="empty">{products.length ? 'No products match your filters.' : 'The catalog is empty.'}</p>}
  </>;
}

export function Catalog({ products, refresh, openProduct }) {
  return <>
    <section className="hero" aria-labelledby="catalog-title">
      <div className="hero-copy">
        <h1 id="catalog-title">Product catalog</h1>
        <p>Browse products, compare pack sizes, and check what’s in stock.</p>
      </div>
      <div className="hero-art" aria-hidden="true"><span /><span /><span /></div>
    </section>
    <section className="catalog-content" aria-label="Products">
      <Resource result={products} onRetry={refresh}>
        {(data) => <CatalogList products={data} openProduct={openProduct} />}
      </Resource>
    </section>
  </>;
}
