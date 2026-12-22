'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { publicApi } from '../../services/api';
import { FALLBACK_HOUSES, FALLBACK_EVENTS } from '../../data/fallbackData';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import HouseEventsModal from '../../components/HouseEventsModal';
import CinematicBackdrop from '../../components/CinematicBackdrop';

export default function CompetitionPage() {
  const [bundle, setBundle] = useState(null);
  const [selectedHouse, setSelectedHouse] = useState(null);

  useEffect(() => {
    publicApi.getSiteBundle().then((res) => setBundle(res.data)).catch(() => setBundle(null));
  }, []);

  const houses = (bundle?.houses?.length ? bundle.houses : FALLBACK_HOUSES).slice(0, 6);
  const events = bundle?.events?.length ? bundle.events : FALLBACK_EVENTS;
  const selectedHouseEvents = selectedHouse
    ? events.filter((ev) => ev.house?._id === selectedHouse._id || ev.house === selectedHouse._id)
    : [];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="section-pad" style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <CinematicBackdrop imageUrl="/uploads/got-longclaw.jpg" opacity={0.38} duration={24} />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <p className="meta-label">COMPETITION · SIX GREAT HOUSES</p>
            <h1 className="section-h2" style={{ marginTop: '0.4rem' }}>Choose Your House</h1>
            <p style={{ color: '#94a3b8', marginTop: '0.5rem' }}>
              Six iconic Houses of Westeros. Tap a banner to inspect its competitions and prize pool.
            </p>
          </div>

          <div className="grid-3">
            {houses.map((house, idx) => {
              const count = events.filter((e) => e.house?._id === house._id || e.house === house._id).length;
              return (
                <motion.button
                  key={house._id}
                  type="button"
                  onClick={() => setSelectedHouse(house)}
                  className="house-card"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  style={{ borderTop: `3px solid ${house.accentColor || '#a855f7'}` }}
                >
                  {house.bannerImage && <img src={house.bannerImage} alt={house.name} />}
                  <div className="house-card-overlay">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                      <span className="meta-label" style={{ color: house.accentColor || '#c084fc' }}>
                        {house.archetype}
                      </span>
                      <span
                        className="meta-label"
                        style={{
                          background: 'rgba(220,38,38,0.32)',
                          border: '1px solid #ef4444',
                          color: '#f8fafc',
                          padding: '0.18rem 0.55rem',
                          borderRadius: '999px',
                          fontSize: '0.6rem',
                        }}
                      >
                        {count} {count === 1 ? 'Trial' : 'Trials'}
                      </span>
                    </div>
                    <h2 style={{ fontFamily: 'var(--font-got)', fontSize: '1.35rem', color: '#fff' }}>{house.name}</h2>
                    <p style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: '#cbd5e1', marginTop: '0.2rem' }}>
                      “{house.motto}”
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
      <HouseEventsModal house={selectedHouse} events={selectedHouseEvents} onClose={() => setSelectedHouse(null)} />
    </div>
  );
}
