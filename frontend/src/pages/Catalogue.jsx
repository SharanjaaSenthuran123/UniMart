import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import { CATEGORY_NAMES, MAX_SEARCH_LENGTH, searchError } from '../format.js';

export default function Catalogue() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') ?? '';
  const categoryParam = searchParams.get('category') ?? '';

  const [input, setInput] = useState(queryParam);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setInput(queryParam);
  }, [queryParam]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (queryParam) params.set('q', queryParam);
    if (categoryParam) params.set('category', categoryParam);
    const qs = params.toString();

    api(`/products${qs ? `?${qs}` : ''}`)
      .then((data) => {
        if (!cancelled) setProducts(data.products);
      })
      .catch((err) => {
        if (cancelled) return;
        setProducts([]);
        setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [queryParam, categoryParam]);

  function handleSubmit(event) {
    event.preventDefault();
    const text = input.trim();
    const problem = searchError(text);
    setFormError(problem);
    if (problem) return;

    const next = new URLSearchParams(searchParams);
    if (text) next.set('q', text);
    else next.delete('q');
    setSearchParams(next);
  }

  function selectCategory(cat) {
    const next = new URLSearchParams(searchParams);
    if (cat) next.set('category', cat);
    else next.delete('category');
    setSearchParams(next);
  }

  function clearAll() {
    setInput('');
    setFormError('');
    setSearchParams({});
  }

  return (
    <>
      <div className="catalogue-header">
        <h1>Product Catalogue</h1>
        <p>Browse and search all active UniMart items.</p>

        <form className="search-bar" onSubmit={handleSubmit} role="search">
          <input
            aria-label="Search products"
            placeholder="Search by product name or description…"
            value={input}
            maxLength={MAX_SEARCH_LENGTH}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit">Search</button>
          {(queryParam || categoryParam || input) && (
            <button type="button" className="secondary" onClick={clearAll}>
              Clear filters
            </button>
          )}
        </form>
        {formError && <p className="alert alert-error" role="alert">{formError}</p>}

        <div className="filter-pills" role="group" aria-label="Filter by category">
          <button
            type="button"
            className={`pill ${categoryParam === '' ? 'active' : ''}`}
            onClick={() => selectCategory('')}
          >
            All
          </button>
          {CATEGORY_NAMES.map((cat) => (
            <button
              type="button"
              key={cat}
              className={`pill ${categoryParam === cat ? 'active' : ''}`}
              onClick={() => selectCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="status" aria-live="polite">
        {loading && <p>Loading products…</p>}
        {error && <p className="alert alert-error" role="alert">{error}</p>}
        {!loading && !error && (
          <p>
            Showing {products.length} {products.length === 1 ? 'product' : 'products'}
            {categoryParam ? ` in ${categoryParam}` : ''}
            {queryParam ? ` matching “${queryParam}”` : ''}.
          </p>
        )}
      </div>

      {!loading && !error && products.length === 0 ? (
        <div className="empty-state card">
          <h2>No products found</h2>
          <p className="muted">Try clearing your search or choosing another category.</p>
          <button type="button" className="secondary" onClick={clearAll}>Show all products</button>
        </div>
      ) : (
        <div className="grid" aria-busy={loading}>
          {products.map((p) => (
            <ProductCard product={p} key={p.id} />
          ))}
        </div>
      )}
    </>
  );
}
