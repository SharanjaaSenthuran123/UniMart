import { useEffect, useState } from 'react';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import { MAX_SEARCH_LENGTH, searchError } from '../format.js';

export default function Home() {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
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
    const text = input.trim();
    const problem = searchError(text);
    setFormError(problem);
    if (!problem) setQuery(text); // an empty search shows the whole catalogue
  }

  function clearSearch() {
    setInput('');
    setFormError('');
    setQuery('');
  }

  return (
    <>
      <section className="hero">
        <h1>Campus essentials, delivered</h1>
        <p>Stationery, tech and everyday gear for university life.</p>
        <form className="search" onSubmit={handleSubmit} role="search">
          <input
            aria-label="Search products"
            placeholder="Search products by name"
            value={input}
            maxLength={MAX_SEARCH_LENGTH}
            onChange={(e) => setInput(e.target.value)}
          />
          <button>Search</button>
          {(query || input) && (
            <button type="button" className="secondary" onClick={clearSearch}>
              Clear
            </button>
          )}
        </form>
        {formError && <p className="error" role="alert">{formError}</p>}
      </section>

      <div className="status" aria-live="polite">
        {/* React escapes text placed in {}, so markup is shown, never run. */}
        {query && !error && !loading && (
          <p>
            {products.length} {products.length === 1 ? 'result' : 'results'} for “{query}”
          </p>
        )}
        {loading && <p>Loading products…</p>}
        {error && <p className="error" role="alert">{error}</p>}
        {!loading && !error && products.length === 0 && <p>No products found.</p>}
      </div>

      <div className="grid" aria-busy={loading}>
        {products.map((p) => (
          <ProductCard product={p} key={p.id} />
        ))}
      </div>
    </>
  );
}
