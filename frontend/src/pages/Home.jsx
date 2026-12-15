import { useEffect, useState } from 'react';

export default function Home() {
  const [status, setStatus] = useState('Checking...');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setStatus(`API: ${data.status}, database: ${data.database}`))
      .catch(() => setStatus('Cannot reach the API. Is the backend running?'));
  }, []);

  return (
    <>
      <h1>Welcome to UniMart</h1>
      <p>{status}</p>
    </>
  );
}
