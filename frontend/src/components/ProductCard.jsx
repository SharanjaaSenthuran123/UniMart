import { Link } from 'react-router-dom';
import { formatPrice, stockInfo } from '../format.js';
import ProductImage from './ProductImage.jsx';

export default function ProductCard({ product }) {
  const stock = stockInfo(product.stock);
  return (
    <article className="card product-card">
      <Link to={`/products/${product.id}`} className="card-image-link" aria-label={`View ${product.name}`}>
        <ProductImage product={product} />
      </Link>
      <div className="card-body">
        <div className="card-meta">
          {product.category && <span className="category-chip">{product.category}</span>}
          <span className={`badge badge-${stock.level}`}>{stock.label}</span>
        </div>
        <h2>
          <Link to={`/products/${product.id}`} className="card-title-link">
            {product.name}
          </Link>
        </h2>
        <p className="description">{product.description}</p>
        <div className="card-footer">
          <strong className="price">{formatPrice(product.price_cents)}</strong>
          <Link to={`/products/${product.id}`} className="btn btn-sm btn-outline">
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
