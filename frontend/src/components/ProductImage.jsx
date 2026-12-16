import { useState } from 'react';

// Only pictures served by our own API are shown. Anything else gets the placeholder.
const SAFE_IMAGE_URL = /^\/api\/product-images\/[a-z0-9][a-z0-9.-]*$/;

export default function ProductImage({ product }) {
  const [failed, setFailed] = useState(false);

  if (!failed && SAFE_IMAGE_URL.test(product.image_url ?? '')) {
    return (
      <img
        className="product-image"
        src={product.image_url}
        alt={product.name}
        width="600"
        height="450"
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <div className="product-image placeholder" role="img" aria-label={`No picture for ${product.name}`}>
      {Array.from(product.name)[0]?.toUpperCase()}
    </div>
  );
}
