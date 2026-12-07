import { useState } from 'react';
import { PackageIcon } from './PackageIcon.jsx';

export function ProductImage({ product }) {
  const [failedUrl, setFailedUrl] = useState(null);
  return <div className="product-image">
    {product.imageUrl && failedUrl !== product.imageUrl
      ? <img src={product.imageUrl} alt={product.name} loading="lazy" onError={() => setFailedUrl(product.imageUrl)} />
      : <PackageIcon />}
  </div>;
}
