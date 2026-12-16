import { useEffect, useState } from 'react';
import { api } from '../api.js';

const formatPrice = (cents) => `Rs. ${(cents / 100).toFixed(2)}`;

export default function Home() {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Searches only when the form is submitted, not on every key press.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api(`/products?q=${encodeURIComponent(query)}`)
      .then((data) => !cancelled && setProducts(data.products))
      .catch((err) => {
        if (cancelled) return;
        setProducts([]);
        setError(err.message);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [query]);

  function handleSubmit(event) {
    event.preventDefault();
    setQuery(input.trim());
  }

  return (
    <>
      <h1>Products</h1>
      <form className="search" onSubmit={handleSubmit}>
        <input
          aria-label="Search products"
          placeholder="Search products"
          value={input}
          maxLength={100}
          onChange={(e) => setInput(e.target.value)}
        />
        <button>Search</button>
      </form>

      {/* React escapes text placed in {}, so markup is shown, never run. */}
      {query && <p>Results for “{query}”</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && products.length === 0 && <p>No products found.</p>}

      <div className="grid">
        {products.map((p) => (
          <article className="card" key={p.id}>
            <h2>{p.name}</h2>
            <p>{p.description}</p>
            <strong>{formatPrice(p.price_cents)}</strong>
            <small>{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</small>
          </article>
        ))}
      </div>
    </>
  );
}
