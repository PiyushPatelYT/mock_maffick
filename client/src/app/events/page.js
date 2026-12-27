'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Trophy } from 'lucide-react';
import { publicApi } from '../../services/api';
import { FALLBACK_EVENTS } from '../../data/fallbackData';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import CinematicBackdrop from '../../components/CinematicBackdrop';

export default function EventsPage() {
  const [events, setEvents] = useState(FALLBACK_EVENTS);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    publicApi.getSiteBundle().then((res) => {
      if (res.data?.events?.length) setEvents(res.data.events);
    }).catch(() => {});
  }, []);

  const categories = ['All', ...Array.from(new Set(events.map((e) => e.category).filter(Boolean)))];
  const filtered = filter === 'All' ? events : events.filter((e) => e.category === filter);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="section-pad" style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <CinematicBackdrop imageUrl="/uploads/got-dragonstone.jpg" opacity={0.38} duration={25} />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
            <div>
              <p className="meta-label">EVENTS & ARENAS</p>
              <h1 className="section-h2" style={{ marginTop: '0.3rem' }}>Trials of Maffick ’27</h1>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={filter === cat ? 'btn-crimson' : 'btn-glass'}
                  style={{ padding: '0.45rem 0.9rem', fontSize: '0.68rem' }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-3">
            {filtered.map((ev, idx) => (
              <motion.article
                key={ev._id}
                className="glass-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="meta-label">{ev.category}</span>
                  <span className="meta-label" style={{ color: 'var(--ember)' }}>{ev.status}</span>
                </div>
                <h2 style={{ fontFamily: 'var(--font-got)', fontSize: '1.2rem', color: 'var(--text)' }}>{ev.title}</h2>
                <p style={{ color: 'var(--muted)', fontSize: '0.94rem' }}>{ev.description}</p>
                <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border)', display: 'flex', flexWrap: 'wrap', gap: '0.85rem', fontSize: '0.78rem', color: 'var(--text)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><Calendar size={13} color="var(--gold)" /> {ev.day} • {ev.time}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><MapPin size={13} color="var(--ember)" /> {ev.venue}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><Trophy size={13} color="var(--gold)" /> {ev.prizePool}</span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
