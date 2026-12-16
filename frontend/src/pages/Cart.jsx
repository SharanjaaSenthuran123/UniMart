import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { formatPrice } from '../format.js';

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [error, setError] = useState('');
  const run = (request) => {
    setError('');
    return request.then(setCart).catch((e) => setError(e.message));
  };
  useEffect(() => { run(api('/cart')); }, []);

  if (!cart) return <p className={error ? 'error' : ''}>{error || 'Loading cart…'}</p>;
  return (
    <>
      <h1>Your cart</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {!cart.items.length ? <p>Your cart is empty. <Link to="/">Browse products</Link></p> : (
        <div className="card">
          {cart.items.map((i) => (
            <div className="line" key={i.product_id}>
              <span><strong>{i.name}</strong><br />{formatPrice(i.unit_price_cents)} each
                {!i.available && <span className="error"><br />Not enough stock ({i.stock} left)</span>}</span>
              <label>Quantity
                <select value={i.quantity} onChange={(e) => run(api(`/cart/items/${i.product_id}`, { method: 'PUT', body: { quantity: Number(e.target.value) } }))}>
                  {Array.from({ length: 20 }, (_, n) => <option key={n + 1}>{n + 1}</option>)}
                </select>
              </label>
              <strong>{formatPrice(i.subtotal_cents)}</strong>
              <button className="secondary" onClick={() => run(api(`/cart/items/${i.product_id}`, { method: 'DELETE' }))}>Remove</button>
            </div>
          ))}
          <p className="total">Total: {formatPrice(cart.total_cents)}</p>
          {cart.items.every((i) => i.available) && <Link to="/checkout">Go to checkout</Link>}
        </div>
      )}
    </>
  );
}
