import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../api.js';
import OrderCard from '../components/OrderCard.jsx';

export default function OrderDetail() {
  const { id } = useParams();
  const confirmed = useLocation().state?.confirmed;
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api(`/orders/${encodeURIComponent(id)}`).then((d) => setOrder(d.order)).catch((e) => setError(e.message));
  }, [id]);

  if (!order) return <p className={error ? 'error' : ''}>{error || 'Loading order…'}</p>;
  return (
    <>
      <h1>{confirmed ? 'Order confirmed' : 'Order details'}</h1>
      <OrderCard order={order} />
      <Link to="/orders">View order history</Link>
    </>
  );
}
