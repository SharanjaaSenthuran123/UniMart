import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../api.js';
import OrderCard from '../components/OrderCard.jsx';

export default function OrderDetail({ user, authChecked }) {
  const { id } = useParams();
  const confirmed = useLocation().state?.confirmed;
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authChecked && user?.role === 'customer') {
      api(`/orders/${encodeURIComponent(id)}`)
        .then((d) => setOrder(d.order))
        .catch((e) => setError(e.message));
    }
  }, [authChecked, id, user?.id, user?.role]);

  if (!authChecked) return <p className="muted">Loading…</p>;
  if (!user) {
    return (
      <div className="empty-state card">
        <h1>Order Details</h1>
        <p className="muted">Please log in to view this order.</p>
        <Link to="/login" className="btn">Log in</Link>
      </div>
    );
  }
  if (!order) return <p className={error ? 'alert alert-error' : 'muted'}>{error || 'Loading order…'}</p>;

  return (
    <>
      <Link to="/orders" className="back-link">← Back to My Orders</Link>
      <h1>{confirmed ? 'Order confirmed!' : 'Order details'}</h1>
      {confirmed && (
        <p className="alert alert-success" role="status">
          Thank you for your order! Your reference number is below.
        </p>
      )}
      <OrderCard order={order} />
      <div className="actions-row">
        <Link to="/orders" className="btn btn-outline">View all orders</Link>
        <Link to="/products" className="btn">Continue shopping</Link>
      </div>
    </>
  );
}
