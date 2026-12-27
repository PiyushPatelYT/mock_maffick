'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ScrollText, Mail, Phone } from 'lucide-react';
import { publicApi } from '../../services/api';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import CinematicBackdrop from '../../components/CinematicBackdrop';
import EmberCanvas from '../../components/EmberCanvas';

export default function ContactPage() {
  const [houses, setHouses] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    college: 'MANIT Bhopal',
    housePreference: 'Undecided',
  });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    publicApi.getSiteBundle().then((res) => setHouses((res.data.houses || []).slice(0, 6))).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await publicApi.register(form);
      setStatus({ type: 'success', message: res.data.message });
      setForm({ name: '', email: '', phone: '', college: 'MANIT Bhopal', housePreference: 'Undecided' });
    } catch (err) {
      setStatus({ type: 'error', message: err.response?.data?.error || 'Could not reach the Citadel.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="section-pad" style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <CinematicBackdrop imageUrl="/uploads/got-ironthrone.jpg" opacity={0.44} duration={22} />
        <EmberCanvas density={30} />
        <div className="container" style={{ maxWidth: '820px', position: 'relative', zIndex: 2 }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
              <p className="meta-label">CONTACT US · PLEDGE YOUR SWORD</p>
              <h1 className="section-h2" style={{ marginTop: '0.3rem' }}>Register for Maffick ’27</h1>
            </div>

            <form onSubmit={handleSubmit} className="glass-card" style={{ display: 'grid', gap: '1rem', marginBottom: '1.75rem' }}>
              <div className="grid-2" style={{ gap: '1rem' }}>
                <input className="got-input" required placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <input className="got-input" type="email" required placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="grid-2" style={{ gap: '1rem' }}>
                <input className="got-input" required placeholder="Phone *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <select className="got-select" value={form.housePreference} onChange={(e) => setForm({ ...form, housePreference: e.target.value })}>
                  <option value="Undecided">Select Preferred House</option>
                  {houses.map((h) => (
                    <option key={h._id} value={h.name}>{h.name}</option>
                  ))}
                </select>
              </div>
              <input className="got-input" placeholder="Institute / College" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />

              {status.message && (
                <div
                  style={{
                    padding: '0.8rem 1rem',
                    borderRadius: '2px',
                    background: status.type === 'success' ? 'var(--raised)' : 'var(--primary)',
                    border: `1px solid ${status.type === 'success' ? 'var(--gold)' : 'var(--ember)'}`,
                  }}
                >
                  {status.message}
                </div>
              )}

              <button type="submit" disabled={submitting} className="btn-crimson" style={{ justifyContent: 'center' }}>
                <ScrollText size={16} /> {submitting ? 'Dispatching Raven…' : 'Register Allegiance'}
              </button>
            </form>

            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="glass-card" style={{ padding: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <Mail size={20} color="var(--gold)" />
                <div>
                  <p className="meta-label">EMAIL</p>
                  <p style={{ fontSize: '0.92rem' }}>maffick@manit.ac.in</p>
                </div>
              </div>
              <div className="glass-card" style={{ padding: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <Phone size={20} color="var(--ember)" />
                <div>
                  <p className="meta-label">CAMPUS</p>
                  <p style={{ fontSize: '0.92rem' }}>MANIT Campus, Link Road No. 3, Bhopal</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
