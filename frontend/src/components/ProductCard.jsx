import { Link } from 'react-router-dom';
import { formatPrice, stockInfo } from '../format.js';
import ProductImage from './ProductImage.jsx';

export default function ProductCard({ product }) {
  const stock = stockInfo(product.stock);
  return (
    <article className="card product-card">
      <Link to={`/products/${product.id}`} className="card-link" aria-label={`View ${product.name}`}>
        <ProductImage product={product} />
        <div className="card-body">
          <h2>{product.name}</h2>
          <p className="description">{product.description}</p>
          <div className="card-footer">
            <strong className="price">{formatPrice(product.price_cents)}</strong>
            <span className={`badge badge-${stock.level}`}>{stock.label}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
