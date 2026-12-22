import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Login({ onLogin }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const registered = useLocation().state?.registered;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    const body = Object.fromEntries(new FormData(event.target));
    try {
      const { user } = await api('/auth/login', { method: 'POST', body });
      onLogin(user);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="card auth-card">
      <h1>Log in</h1>
      <p className="muted">Sign in to manage your cart, orders, or store.</p>
      {registered && (
        <p className="alert alert-success" role="status">
          Account created! You can now log in.
        </p>
      )}
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Password
          <input name="password" type="password" required autoComplete="current-password" />
        </label>
        {error && <p className="alert alert-error" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="form-footer">
        New to UniMart? <Link to="/register">Create an account</Link>
      </p>
    </div>
  );
}
