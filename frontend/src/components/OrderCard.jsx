import { Link } from 'react-router-dom';
import { formatDate } from '../format.js';
import OrderLines from './OrderLines.jsx';

export default function OrderCard({ order, showLink = false }) {
  const statusClass = order.status === 'CONFIRMED' ? 'badge-ok' : 'badge-out';
  return (
    <article className="card order">
      <div className="order-header">
        <div>
          <h2>{order.order_ref}</h2>
          <p className="muted">{formatDate(order.created_at)}</p>
        </div>
        <div className="order-header-right">
          <span className={`badge ${statusClass}`}>{order.status}</span>
          {showLink && (
            <Link to={`/orders/${order.id}`} className="btn btn-sm btn-outline">
              Order details
            </Link>
          )}
        </div>
      </div>
      <OrderLines items={order.items} total={order.total_cents} />
    </article>
  );
}
