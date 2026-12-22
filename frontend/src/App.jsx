import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { api } from './api.js';
import Footer from './components/Footer.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminProducts from './pages/AdminProducts.jsx';
import Cart from './pages/Cart.jsx';
import Catalogue from './pages/Catalogue.jsx';
import Checkout from './pages/Checkout.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import OrderDetail from './pages/OrderDetail.jsx';
import Orders from './pages/Orders.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Register from './pages/Register.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const updateCartCount = useCallback((cart) => {
    const total = (cart?.items ?? []).reduce((sum, item) => sum + item.quantity, 0);
    setCartCount(total);
  }, []);

  const refreshCartCount = useCallback(() => {
    api('/cart')
      .then(updateCartCount)
      .catch(() => setCartCount(0));
  }, [updateCartCount]);

  // Ask the server who is logged in. The browser never decides this itself.
  useEffect(() => {
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (user?.role === 'customer') {
      refreshCartCount();
    } else {
      setCartCount(0);
    }
  }, [user, refreshCartCount]);

  async function logout() {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    setCartCount(0);
    setMenuOpen(false);
    navigate('/');
  }

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="app-shell">
      <header className="navbar-wrap">
        <nav className="container navbar" aria-label="Main navigation">
          <Link to="/" className="brand" onClick={closeMenu}>
            <span className="brand-mark" aria-hidden="true">U</span>
            UniMart
          </Link>

          <button
            type="button"
            className="menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>

          <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
            <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
            <NavLink to="/products" onClick={closeMenu}>Products</NavLink>
            {user?.role === 'customer' && (
              <>
                <NavLink to="/cart" onClick={closeMenu} className="nav-cart">
                  Cart {cartCount > 0 && <span className="cart-pill">{cartCount}</span>}
                </NavLink>
                <NavLink to="/orders" onClick={closeMenu}>My Orders</NavLink>
              </>
            )}
            {user?.role === 'admin' && (
              <>
                <NavLink to="/admin" end onClick={closeMenu}>Dashboard</NavLink>
                <NavLink to="/admin/products" onClick={closeMenu}>Manage Products</NavLink>
              </>
            )}

            <span className="nav-divider" aria-hidden="true" />

            {user ? (
              <div className="nav-user">
                <span className="user-chip">
                  {user.name} <small>({user.role})</small>
                </span>
                <button type="button" className="btn-sm secondary" onClick={logout}>Log out</button>
              </div>
            ) : (
              <div className="nav-auth">
                <Link to="/login" className="btn btn-sm btn-outline" onClick={closeMenu}>Log in</Link>
                <Link to="/register" className="btn btn-sm" onClick={closeMenu}>Register</Link>
              </div>
            )}
          </div>
        </nav>
      </header>

      <main className="container main-content">
        {/* key: pages reload their data when the account changes */}
        <Routes key={user?.id ?? 'guest'}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Catalogue />} />
          <Route path="/products/:id" element={<ProductDetail user={user} onCartChange={updateCartCount} />} />
          <Route path="/cart" element={<Cart user={user} authChecked={authChecked} onCartChange={updateCartCount} />} />
          <Route path="/checkout" element={<Checkout user={user} authChecked={authChecked} onCartCleared={() => setCartCount(0)} />} />
          <Route path="/orders" element={<Orders user={user} authChecked={authChecked} />} />
          <Route path="/orders/:id" element={<OrderDetail user={user} authChecked={authChecked} />} />
          <Route path="/login" element={<Login onLogin={setUser} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<AdminDashboard user={user} authChecked={authChecked} />} />
          <Route path="/admin/products" element={<AdminProducts user={user} authChecked={authChecked} />} />
          <Route
            path="*"
            element={
              <div className="empty-state card">
                <h1>Page not found</h1>
                <p className="muted">The page you are looking for does not exist.</p>
                <Link to="/" className="btn">Back to Home</Link>
              </div>
            }
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
