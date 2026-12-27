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
            background: 'rgba(20, 17, 15, 0.88)',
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
              borderColor: 'var(--gold)',
            }}
          >
            <button
              onClick={onClose}
              aria-label="Close house modal"
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                color: 'var(--text)',
                width: '36px',
                height: '36px',
                borderRadius: '2px',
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
                  style={{ width: '58px', height: '78px', objectFit: 'cover', borderRadius: '2px', border: '1px solid var(--gold)' }}
                />
              )}
              <div>
                <p className="meta-label" style={{ color: 'var(--gold)' }}>
                  {house.archetype} • “{house.motto}”
                </p>
                <h3 style={{ fontFamily: 'var(--font-got)', fontSize: '1.6rem', color: 'var(--text)', marginTop: '0.2rem' }}>{house.name}</h3>
              </div>
            </div>

            <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>{house.description}</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {events.length === 0 ? (
                <p style={{ color: 'var(--muted)' }}>Trials for this house will be proclaimed soon.</p>
              ) : (
                events.map((ev) => (
                  <div
                    key={ev._id}
                    style={{
                      background: 'var(--bg)',
                      border: '1px solid var(--border)',
                      borderRadius: '2px',
                      padding: '1.1rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <h4 style={{ fontFamily: 'var(--font-got)', fontSize: '1.15rem', color: 'var(--text)' }}>{ev.title}</h4>
                      <span className="meta-label" style={{ background: 'var(--primary)', padding: '0.2rem 0.6rem', borderRadius: '2px', color: 'var(--text)', border: '1px solid var(--gold)' }}>
                        {ev.status}
                      </span>
                    </div>
                    <p style={{ color: 'var(--muted)', fontSize: '0.95rem', marginTop: '0.4rem' }}>{ev.description}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><Calendar size={14} color="var(--gold)" /> {ev.day} • {ev.time}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><MapPin size={14} color="var(--ember)" /> {ev.venue}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><Trophy size={14} color="var(--gold)" /> {ev.prizePool}</span>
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
