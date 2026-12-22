import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import AddToCart from '../components/AddToCart.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { formatPrice, isValidProductId, stockInfo } from '../format.js';

export default function ProductDetail({ user, onCartChange }) {
  const { id } = useParams();
  const validId = isValidProductId(id);
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(validId);

  useEffect(() => {
    if (!validId) return undefined;
    let cancelled = false;
    setLoading(true);
    setError('');
    setProduct(null);
    api(`/products/${id}`)
      .then((data) => !cancelled && setProduct(data.product))
      .catch((err) => !cancelled && setError(err.status === 404 ? 'This product could not be found.' : err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id, validId]);

  const back = <Link to="/products" className="back-link">← Back to catalogue</Link>;

  if (!validId) {
    return (
      <>
        {back}
        <p className="alert alert-error" role="alert">This product link is not valid.</p>
      </>
    );
  }
  if (loading) return <>{back}<p className="muted">Loading product…</p></>;
  if (error || !product) return <>{back}<p className="alert alert-error" role="alert">{error || 'Something went wrong.'}</p></>;

  const stock = stockInfo(product.stock);
  return (
    <>
      {back}
      <article className="detail">
        <ProductImage product={product} />
        <div className="detail-info">
          {product.category && <span className="category-chip">{product.category}</span>}
          <h1>{product.name}</h1>
          <p className="detail-price">{formatPrice(product.price_cents)}</p>
          <span className={`badge badge-${stock.level}`}>{stock.label}</span>
          <p className="detail-description">{product.description || 'No description yet.'}</p>
          {product.stock > 0 ? (
            <AddToCart
              productId={product.id}
              stock={product.stock}
              user={user}
              onCartChange={onCartChange}
            />
          ) : (
            <p className="alert alert-info">This item is currently out of stock.</p>
          )}
        </div>
      </article>
    </>
  );
}
