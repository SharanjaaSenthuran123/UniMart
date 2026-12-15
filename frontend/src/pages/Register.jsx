import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Register() {
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.target));
    try {
      await api('/auth/register', { method: 'POST', body });
      navigate('/login');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h1>Create account</h1>
      <label>Name<input name="name" required maxLength={80} /></label>
      <label>Email<input name="email" type="email" required /></label>
      <label>
        Password (10 characters or more)
        <input name="password" type="password" required minLength={10} maxLength={72} />
      </label>
      {error && <p className="error">{error}</p>}
      <button>Register</button>
    </form>
  );
}
