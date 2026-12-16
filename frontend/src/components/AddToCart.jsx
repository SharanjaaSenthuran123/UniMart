import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function AddToCart({ productId }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function add() {
    setBusy(true);
    try {
      await api('/cart/items', { method: 'POST', body: { productId, quantity: 1 } });
      setMessage('Added to cart.');
    } catch (e) {
      setMessage(e.message);
    }
    setBusy(false);
  }
  return (
    <>
      <button onClick={add} disabled={busy}>Add to cart</button>
      <p role="status">{message} <Link to="/cart">View cart</Link></p>
    </>
  );
}
