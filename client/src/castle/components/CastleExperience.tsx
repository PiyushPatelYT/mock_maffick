'use client';

import { useEffect, useState } from 'react';
import { Calendar, MapPin, ScrollText, X } from 'lucide-react';
import Navbar from '../../components/Navbar';
import { publicApi } from '../../services/api';
import { FALLBACK_DAYS } from '../../data/fallbackData';
import Castle from './castle';
import ControlPanel from './control-panel';
import LoadingOverlay from './loading-overlay';
import TimelineOverlay from './TimelineOverlay';
import { useAppStore } from '../store';

export default function CastleExperience() {
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [days, setDays] = useState(FALLBACK_DAYS);

  useEffect(() => {
    const { startBackgroundAudio, stopBackgroundAudio } = useAppStore.getState();
    startBackgroundAudio();
    return () => {
      stopBackgroundAudio();
    };
  }, []);

  useEffect(() => {
    publicApi
      .getSiteBundle()
      .then((res) => {
        if (res.data?.campaignDays?.length) setDays(res.data.campaignDays);
      })
      .catch(() => {});
  }, []);

  return (
    <div
      style={{
        height: '100vh',
        width: '100vw',
        position: 'relative',
        overflow: 'hidden',
        background: 'var(--bg)',
      }}
    >
      <Navbar />

      <Castle />
      <ControlPanel />
      <LoadingOverlay />
      <TimelineOverlay />

      {/* Campaign Schedule Drawer Trigger */}
      <button
        type="button"
        onClick={() => setScheduleOpen((v) => !v)}
        className="btn-crimson"
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          zIndex: 35,
          padding: '0.65rem 1.15rem',
          fontSize: '0.72rem',
          letterSpacing: '0.14em',
        }}
      >
        {scheduleOpen ? (
          <>
            <X size={15} /> CLOSE SCHEDULE
          </>
        ) : (
          <>
            <ScrollText size={15} /> CAMPAIGN SCHEDULE
          </>
        )}
      </button>

      {/* Controls hint */}
      <div
        style={{
          position: 'fixed',
          bottom: '22px',
          left: '20px',
          zIndex: 35,
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'var(--text)',
          background: 'rgba(20, 17, 15, 0.72)',
          border: '1px solid var(--border)',
          borderRadius: '2px',
          padding: '6px 12px',
          pointerEvents: 'none',
        }}
      >
        Drag to Orbit · Scroll to Zoom
      </div>

      {/* Slide-over Campaign Schedule Panel */}
      {scheduleOpen && (
        <aside
          aria-label="Maffick 27 Campaign Schedule"
          style={{
            position: 'fixed',
            top: '92px',
            right: '20px',
            bottom: '74px',
            width: 'min(440px, calc(100vw - 40px))',
            zIndex: 38,
            background: 'var(--bg)',
            border: '1px solid var(--gold)',
            borderRadius: '2px',
            padding: '1.25rem',
            overflowY: 'auto',
          }}
        >
          <p className="meta-label">FULL CAMPAIGN SCHEDULE</p>
          <h2
            style={{
              fontFamily: 'var(--font-got)',
              fontSize: '1.4rem',
              color: 'var(--text)',
              marginTop: '0.2rem',
              marginBottom: '1rem',
            }}
          >
            Maffick ’27 Timeline
          </h2>

          <div style={{ display: 'grid', gap: '1.25rem' }}>
            {days.map((day) => (
              <div
                key={day._id}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderLeft: '3px solid var(--primary)',
                  borderRadius: '2px',
                  padding: '1rem',
                }}
              >
                <span className="meta-label">{day.label}</span>
                <h3
                  style={{
                    fontFamily: 'var(--font-got)',
                    fontSize: '1.15rem',
                    color: 'var(--text)',
                    marginTop: '0.2rem',
                  }}
                >
                  {day.title}
                </h3>
                <p
                  style={{
                    color: 'var(--muted)',
                    fontSize: '0.85rem',
                    marginBottom: '0.85rem',
                  }}
                >
                  {day.subtitle}
                </p>
                <div style={{ display: 'grid', gap: '0.6rem' }}>
                  {day.items.map((item, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '0.65rem 0.8rem',
                        background: 'var(--bg)',
                        border: '1px solid var(--border)',
                        borderRadius: '2px',
                      }}
                    >
                      <span className="meta-label" style={{ fontSize: '0.62rem' }}>
                        <Calendar
                          size={11}
                          style={{ verticalAlign: 'middle', marginRight: '0.3rem' }}
                        />
                        {item.time} • {item.houseTag}
                      </span>
                      <p
                        style={{
                          fontFamily: 'var(--font-got)',
                          color: 'var(--text)',
                          fontSize: '0.92rem',
                          marginTop: '0.15rem',
                        }}
                      >
                        {item.title}
                      </p>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          color: 'var(--muted)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          marginTop: '0.2rem',
                        }}
                      >
                        <MapPin size={12} color="var(--ember)" /> {item.venue}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </aside>
      )}
    </div>
  );
}
