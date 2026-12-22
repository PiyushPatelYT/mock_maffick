import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ExternalLink } from 'lucide-react';
import { adminApi } from '../services/api';

const PUBLIC_URL = import.meta.env.VITE_PUBLIC_URL || 'http://localhost:3000';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@maffick.manit.ac.in');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.login({ email, password });
      localStorage.setItem('maffick_admin_token', res.data.token);
      localStorage.setItem('maffick_admin_user', JSON.stringify(res.data.admin));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '1.5rem' }}>
      <div className="got-card" style={{ width: 'min(100%, 440px)' }}>
        <a
          href={PUBLIC_URL}
          target="_blank"
          rel="noreferrer"
          className="t-micro"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none', marginBottom: '1.25rem' }}
        >
          <ExternalLink size={14} /> Open Public Realm
        </a>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <ShieldCheck size={28} color="#EBD078" />
          <h1 className="t-h3" style={{ fontSize: '1.5rem' }}>The Small Council</h1>
        </div>
        <p className="t-body" style={{ fontSize: '0.95rem', marginBottom: '1.5rem' }}>
          Standalone Admin Portal for Maffick ’26. Sign in to manage titles, imagery, events, and live dispatches.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <label className="t-micro" style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.68rem' }}>Council ID / Email</label>
            <input className="got-input" type="text" required placeholder="Any ID or email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="t-micro" style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.68rem' }}>Passphrase</label>
            <input
              className="got-input"
              type="password"
              required
              placeholder="Any passphrase"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div style={{ padding: '0.75rem', background: 'rgba(139,30,30,0.28)', border: '1px solid #c93838', borderRadius: '4px', fontFamily: 'var(--font-ui)', fontSize: '0.85rem' }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-valyrian" style={{ width: '100%' }}>
            {loading ? 'Verifying Seal…' : 'Enter Small Council'}
          </button>
        </form>
      </div>
    </div>
  );
}
