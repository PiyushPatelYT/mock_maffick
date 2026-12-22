'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, MapPin, Trophy } from 'lucide-react';

export default function HouseEventsModal({ house, events, onClose }) {
  return (
    <AnimatePresence>
      {house && (
        <motion.div
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 70,
            background: 'rgba(3, 5, 16, 0.85)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 18 }}
            transition={{ duration: 0.25 }}
            className="glass-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(100%, 740px)',
              maxHeight: '85vh',
              overflowY: 'auto',
              position: 'relative',
              borderColor: house.accentColor || '#a855f7',
            }}
          >
            <button
              onClick={onClose}
              aria-label="Close house modal"
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'rgba(5,8,22,0.8)',
                border: '1px solid rgba(168,85,247,0.45)',
                color: '#f8fafc',
                width: '36px',
                height: '36px',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              {house.bannerImage && (
                <img
                  src={house.bannerImage}
                  alt={house.name}
                  style={{ width: '58px', height: '78px', objectFit: 'cover', borderRadius: '6px', border: `1px solid ${house.accentColor || '#a855f7'}` }}
                />
              )}
              <div>
                <p className="meta-label" style={{ color: house.accentColor || '#c084fc' }}>
                  {house.archetype} • “{house.motto}”
                </p>
                <h3 style={{ fontFamily: 'var(--font-got)', fontSize: '1.6rem', color: '#fff', marginTop: '0.2rem' }}>{house.name}</h3>
              </div>
            </div>

            <p style={{ color: '#cbd5e1', marginBottom: '1.5rem' }}>{house.description}</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {events.length === 0 ? (
                <p style={{ color: '#94a3b8' }}>Trials for this house will be proclaimed soon.</p>
              ) : (
                events.map((ev) => (
                  <div
                    key={ev._id}
                    style={{
                      background: 'rgba(5, 8, 22, 0.8)',
                      border: '1px solid rgba(168, 85, 247, 0.25)',
                      borderRadius: '8px',
                      padding: '1.1rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <h4 style={{ fontFamily: 'var(--font-got)', fontSize: '1.15rem', color: '#fff' }}>{ev.title}</h4>
                      <span className="meta-label" style={{ background: 'rgba(220,38,38,0.3)', padding: '0.2rem 0.6rem', borderRadius: '999px', color: '#f8fafc', border: '1px solid #ef4444' }}>
                        {ev.status}
                      </span>
                    </div>
                    <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginTop: '0.4rem' }}>{ev.description}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.75rem', fontSize: '0.8rem', color: '#cbd5e1' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><Calendar size={14} color="#c084fc" /> {ev.day} • {ev.time}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><MapPin size={14} color="#ef4444" /> {ev.venue}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><Trophy size={14} color="#a855f7" /> {ev.prizePool}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
