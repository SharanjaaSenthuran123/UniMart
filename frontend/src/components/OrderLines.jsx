import { formatPrice } from '../format.js';

export default function OrderLines({ items, total }) {
  return (
    <>
      {items.map((i) => (
        <div className="line" key={i.product_id}>
          <span>{i.product_name ?? i.name}</span>
          <span>{i.quantity} × {formatPrice(i.unit_price_cents)}</span>
          <strong>{formatPrice(i.subtotal_cents)}</strong>
        </div>
      ))}
      <p className="total">Total: {formatPrice(total)}</p>
    </>
  );
}
