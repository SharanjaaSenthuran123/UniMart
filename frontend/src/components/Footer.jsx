import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Link to="/" className="brand footer-logo">UniMart</Link>
          <p>Campus essentials, stationery, tech, and everyday gear for university life.</p>
        </div>

        <div className="footer-links">
          <h3>Shop</h3>
          <Link to="/products">All Products</Link>
          <Link to="/products?category=Stationery">Stationery</Link>
          <Link to="/products?category=Electronics">Electronics</Link>
          <Link to="/products?category=Accessories">Accessories</Link>
        </div>

        <div className="footer-links">
          <h3>Account</h3>
          <Link to="/cart">Shopping Cart</Link>
          <Link to="/orders">My Orders</Link>
          <Link to="/login">Log In</Link>
          <Link to="/register">Register</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          <span>© {new Date().getFullYear()} UniMart. University e-commerce prototype.</span>
          <span>Demo payments only — no real charges.</span>
        </div>
      </div>
    </footer>
  );
}
