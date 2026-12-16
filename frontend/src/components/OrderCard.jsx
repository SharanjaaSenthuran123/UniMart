import OrderLines from './OrderLines.jsx';

export default function OrderCard({ order }) {
  return (
    <article className="card order">
      <h2>{order.order_ref}</h2>
      <p>{new Date(`${order.created_at.replace(' ', 'T')}Z`).toLocaleString()}. Status: {order.status}</p>
      <OrderLines items={order.items} total={order.total_cents} />
    </article>
  );
}
