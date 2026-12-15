import { Link, Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';

export default function App() {
  return (
    <>
      <nav className="navbar">
        <Link to="/" className="brand">UniMart</Link>
      </nav>
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
