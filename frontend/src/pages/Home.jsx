import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import { CATEGORIES } from '../format.js';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    api('/products')
      .then((data) => {
        if (!cancelled) setProducts(data.products);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const featured = products.filter((p) => p.stock > 0).slice(0, 4);
  const activeCount = products.length;
  const inStockCount = products.filter((p) => p.stock > 0).length;

  return (
    <>
      <section className="hero-banner">
        <div>
          <span className="hero-eyebrow">University Campus Store</span>
          <h1>Campus essentials, delivered fast</h1>
          <p>
            Shop curated stationery, study electronics, and everyday gear built for student life.
            Simple ordering, clear stock availability, and fair campus prices.
          </p>
          <div className="hero-actions">
            <Link to="/products" className="btn btn-hero-light">Shop Catalogue</Link>
            <a href="#categories" className="btn btn-hero-ghost">Browse Categories</a>
          </div>
        </div>
        <div className="hero-highlights">
          <div className="hero-stat">
            <strong>{loading ? '—' : activeCount}</strong>
            <span>Products</span>
          </div>
          <div className="hero-stat">
            <strong>{loading ? '—' : inStockCount}</strong>
            <span>In Stock</span>
          </div>
          <div className="hero-stat">
            <strong>{CATEGORIES.length - 1}</strong>
            <span>Categories</span>
          </div>
        </div>
      </section>

      <section className="section" id="categories">
        <div className="section-header">
          <div>
            <h2>Shop by category</h2>
            <p>Jump straight to what you need for lectures and labs.</p>
          </div>
          <Link to="/products" className="btn btn-sm btn-outline">View all products →</Link>
        </div>
        <div className="category-grid">
          {CATEGORIES.filter((c) => c.name !== 'General').map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="category-card"
            >
              <span className="category-icon" aria-hidden="true">{cat.icon}</span>
              <div>
                <h3>{cat.label}</h3>
                <p>{cat.description}</p>
              </div>
            </Link>
          ))}
          <Link to="/products" className="category-card">
            <span className="category-icon" aria-hidden="true">🛍️</span>
            <div>
              <h3>All Products</h3>
              <p>Browse every item available in UniMart</p>
            </div>
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <h2>Featured products</h2>
            <p>Popular in-stock essentials picked from the catalogue.</p>
          </div>
          <Link to="/products" className="btn btn-sm btn-outline">Full catalogue →</Link>
        </div>

        {loading && <p className="muted">Loading featured products…</p>}
        {error && <p className="alert alert-error" role="alert">{error}</p>}
        {!loading && !error && featured.length === 0 && (
          <p className="muted">No featured products available right now.</p>
        )}

        <div className="grid">
          {featured.map((p) => (
            <ProductCard product={p} key={p.id} />
          ))}
        </div>
      </section>
    </>
  );
}
