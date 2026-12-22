import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Register() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    const form = new FormData(event.target);
    const name = String(form.get('name') ?? '').trim();
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    const confirmPassword = String(form.get('confirmPassword') ?? '');

    if (!name) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 10 || password.length > 72) {
      setError('Password must be 10 to 72 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      await api('/auth/register', { method: 'POST', body: { name, email, password } });
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="card auth-card">
      <h1>Create account</h1>
      <p className="muted">Register as a UniMart customer to shop and track your orders.</p>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Full name
          <input name="name" required maxLength={80} placeholder="Alice Perera" autoComplete="name" />
        </label>
        <label>
          Email
          <input name="email" type="email" required placeholder="alice@example.com" autoComplete="email" />
        </label>
        <label>
          Password (10 to 72 characters)
          <input
            name="password"
            type="password"
            required
            minLength={10}
            maxLength={72}
            autoComplete="new-password"
          />
        </label>
        <label>
          Confirm password
          <input
            name="confirmPassword"
            type="password"
            required
            minLength={10}
            maxLength={72}
            autoComplete="new-password"
          />
        </label>
        {error && <p className="alert alert-error" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? 'Creating account…' : 'Register'}
        </button>
      </form>
      <p className="form-footer">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}
