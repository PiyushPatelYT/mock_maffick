'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin } from 'lucide-react';
import { publicApi } from '../../services/api';
import { FALLBACK_DAYS } from '../../data/fallbackData';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import CinematicBackdrop from '../../components/CinematicBackdrop';

export default function TimelinePage() {
  const [days, setDays] = useState(FALLBACK_DAYS);

  useEffect(() => {
    publicApi.getSiteBundle().then((res) => {
      if (res.data?.campaignDays?.length) setDays(res.data.campaignDays);
    }).catch(() => {});
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="section-pad" style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <CinematicBackdrop imageUrl="/uploads/got-kingslanding.jpg" opacity={0.34} duration={26} />
        <div className="container" style={{ maxWidth: '940px', position: 'relative', zIndex: 2 }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <p className="meta-label">FULL CAMPAIGN SCHEDULE</p>
            <h1 className="section-h2" style={{ marginTop: '0.3rem' }}>Maffick ’27 Timeline</h1>
            <p style={{ color: 'var(--muted)', marginTop: '0.5rem' }}>
              Every battle, showcase, and Pro-Night across all three days.
            </p>
          </div>

          <div style={{ display: 'grid', gap: '2rem' }}>
            {days.map((day, idx) => (
              <motion.div
                key={day._id}
                className="glass-card"
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                style={{ borderLeft: '3px solid var(--primary)' }}
              >
                <span className="meta-label">{day.label}</span>
                <h2 style={{ fontFamily: 'var(--font-got)', fontSize: '1.5rem', color: 'var(--text)', marginTop: '0.2rem' }}>{day.title}</h2>
                <p style={{ color: 'var(--muted)', fontSize: '0.94rem', marginBottom: '1.25rem' }}>{day.subtitle}</p>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {day.items.map((item, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                        padding: '0.85rem 1rem',
                        background: 'var(--bg)',
                        borderRadius: '2px',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div>
                        <span className="meta-label" style={{ fontSize: '0.64rem' }}>
                          <Calendar size={12} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
                          {item.time} • {item.houseTag}
                        </span>
                        <p style={{ fontFamily: 'var(--font-got)', color: 'var(--text)', fontSize: '1.02rem', marginTop: '0.15rem' }}>{item.title}</p>
                      </div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <MapPin size={14} color="var(--ember)" /> {item.venue}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
