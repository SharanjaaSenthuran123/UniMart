import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { formatDate, formatPrice } from '../format.js';

export default function AdminDashboard({ user, authChecked }) {
  const [tab, setTab] = useState('orders');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busyOrderId, setBusyOrderId] = useState(null);

  const loadAll = useCallback(() => {
    setLoading(true);
    setError('');
    Promise.all([api('/admin/stats'), api('/admin/orders'), api('/admin/customers')])
      .then(([statsData, ordersData, customersData]) => {
        setStats(statsData.stats);
        setOrders(ordersData.orders);
        setCustomers(customersData.customers);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (authChecked && user?.role === 'admin') {
      loadAll();
    }
  }, [authChecked, user?.role, loadAll]);

  async function updateStatus(orderId, nextStatus) {
    setBusyOrderId(orderId);
    setError('');
    setMessage('');
    try {
      const { order } = await api(`/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? order : o)));
      setMessage(`Order ${order.order_ref} updated to ${order.status}.`);
      const statsData = await api('/admin/stats');
      setStats(statsData.stats);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyOrderId(null);
    }
  }

  if (!authChecked) return <p className="muted">Loading…</p>;
  if (!user || user.role !== 'admin') {
    return (
      <div className="empty-state card">
        <h1>Access denied</h1>
        <p className="muted">This page is available to administrators only.</p>
        <Link to="/" className="btn">Back to Home</Link>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="muted">Overview of store products, customer orders, and accounts.</p>
        </div>
        <Link to="/admin/products" className="btn">Manage Products</Link>
      </div>

      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {message && <p className="alert alert-success" role="status">{message}</p>}

      {loading && !stats ? (
        <p className="muted">Loading dashboard…</p>
      ) : stats ? (
        <div className="stats-grid">
          <div className="stat-card">
            <span>Total Products</span>
            <strong>{stats.total_products}</strong>
            <small>{stats.low_stock_products} low stock · {stats.inactive_products} inactive</small>
          </div>
          <div className="stat-card">
            <span>Total Orders</span>
            <strong>{stats.total_orders}</strong>
            <small>{stats.confirmed_orders} confirmed · {stats.cancelled_orders} cancelled</small>
          </div>
          <div className="stat-card">
            <span>Total Customers</span>
            <strong>{stats.total_customers}</strong>
            <small>Registered customer accounts</small>
          </div>
          <div className="stat-card">
            <span>Confirmed Revenue</span>
            <strong>{formatPrice(stats.revenue_cents)}</strong>
            <small>Excludes cancelled orders</small>
          </div>
        </div>
      ) : null}

      <div className="tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'orders'}
          className={`tab ${tab === 'orders' ? 'active' : ''}`}
          onClick={() => setTab('orders')}
        >
          Orders ({orders.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'customers'}
          className={`tab ${tab === 'customers' ? 'active' : ''}`}
          onClick={() => setTab('customers')}
        >
          Customers ({customers.length})
        </button>
      </div>

      {tab === 'orders' && (
        <div className="card table-wrap">
          {orders.length === 0 ? (
            <p className="muted">No orders yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Update</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td><strong>{order.order_ref}</strong></td>
                    <td>
                      {order.customer_name}
                      <div className="muted">{order.customer_email}</div>
                    </td>
                    <td>
                      {order.items.map((item) => (
                        <div key={item.product_id}>
                          {item.quantity}× {item.product_name}
                        </div>
                      ))}
                    </td>
                    <td><strong>{formatPrice(order.total_cents)}</strong></td>
                    <td>{formatDate(order.created_at)}</td>
                    <td>
                      <span className={`badge ${order.status === 'CONFIRMED' ? 'badge-ok' : 'badge-out'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <select
                        aria-label={`Status for ${order.order_ref}`}
                        value={order.status}
                        disabled={busyOrderId === order.id || order.status === 'CANCELLED'}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                      >
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'customers' && (
        <div className="card table-wrap">
          {customers.length === 0 ? (
            <p className="muted">No customers registered yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Joined</th>
                  <th>Orders</th>
                  <th>Confirmed Spend</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.email}</td>
                    <td>{formatDate(c.created_at)}</td>
                    <td>{c.order_count}</td>
                    <td><strong>{formatPrice(c.total_spent_cents)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </>
  );
}
