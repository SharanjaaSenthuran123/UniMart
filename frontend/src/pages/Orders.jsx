import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import OrderCard from '../components/OrderCard.jsx';

export default function Orders({ user, authChecked }) {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authChecked && user?.role === 'customer') {
      api('/orders')
        .then((d) => setOrders(d.orders))
        .catch((e) => setError(e.message));
    }
  }, [authChecked, user?.id, user?.role]);

  if (!authChecked) return <p className="muted">Loading…</p>;
  if (!user) {
    return (
      <div className="empty-state card">
        <h1>My Orders</h1>
        <p className="muted">Please log in to view your order history.</p>
        <Link to="/login" className="btn">Log in</Link>
      </div>
    );
  }
  if (user.role !== 'customer') {
    return (
      <div className="empty-state card">
        <h1>Customer only</h1>
        <p className="muted">View all customer orders from the Admin Dashboard.</p>
        <Link to="/admin" className="btn">Go to Dashboard</Link>
      </div>
    );
  }
  if (!orders) return <p className={error ? 'alert alert-error' : 'muted'}>{error || 'Loading orders…'}</p>;

  return (
    <>
      <div className="page-header">
        <h1>My Orders</h1>
        <Link to="/products" className="btn btn-sm btn-outline">Shop more</Link>
      </div>
      {!orders.length ? (
        <div className="empty-state card">
          <h2>No orders yet</h2>
          <p className="muted">Once you complete checkout, your orders will appear here.</p>
          <Link to="/products" className="btn">Browse products</Link>
        </div>
      ) : (
        orders.map((o) => <OrderCard key={o.id} order={o} showLink />)
      )}
    </>
  );
}
