import { useEffect, useState } from 'react';
import { api } from '../api.js';
import OrderCard from '../components/OrderCard.jsx';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/orders').then((d) => setOrders(d.orders)).catch((e) => setError(e.message)); }, []);

  if (!orders) return <p className={error ? 'error' : ''}>{error || 'Loading orders…'}</p>;
  return (
    <>
      <h1>Order history</h1>
      {!orders.length && <p>You have no orders yet.</p>}
      {orders.map((o) => <OrderCard key={o.id} order={o} />)}
    </>
  );
}
