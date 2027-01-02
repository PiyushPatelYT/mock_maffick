'use client';

import { useEffect, useRef, useState } from 'react';
import { FestEvent } from '../../data/events';

interface EventModalProps {
  events: FestEvent[];
  activeIndex: number;
  onClose: () => void;
  onSelect: (index: number) => void;
  reducedMotion: boolean;
}

export default function EventModal({
  events,
  activeIndex,
  onClose,
  onSelect,
  reducedMotion,
}: EventModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const [rsvpMap, setRsvpMap] = useState<Record<string, boolean>>({});
  const isOpen = activeIndex >= 0 && activeIndex < events.length;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('maffick27_rsvp');
      if (saved) setRsvpMap(JSON.parse(saved));
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      lastFocusRef.current = document.activeElement as HTMLElement | null;
      requestAnimationFrame(() => closeBtnRef.current?.focus());
    } else if (lastFocusRef.current) {
      const target = lastFocusRef.current;
      lastFocusRef.current = null;
      target.focus?.();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        onSelect((activeIndex - 1 + events.length) % events.length);
      } else if (e.key === 'ArrowRight') {
        onSelect((activeIndex + 1) % events.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, events.length, isOpen, onClose, onSelect]);

  if (!isOpen) return null;

  const event = events[activeIndex];
  const isComing = Boolean(rsvpMap[event.title]);

  const toggleComing = () => {
    setRsvpMap((prev) => {
      const next = { ...prev, [event.title]: !prev[event.title] };
      try {
        window.localStorage.setItem('maffick27_rsvp', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Event details"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'var(--stage-dark)',
        color: 'var(--ink-on-dark)',
        display: 'flex',
        flexDirection: 'column',
        transition: reducedMotion ? 'none' : 'opacity 0.25s ease',
      }}
    >
      {/* Top Bar: Counter (left) & Close (right) matching reference */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 24px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg)',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.16em',
            color: 'var(--accent)',
          }}
        >
          {String(activeIndex + 1).padStart(2, '0')} / {events.length}
        </span>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{
            fontFamily: 'var(--font-got)',
            fontWeight: 700,
            fontSize: '11px',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'var(--ink-on-dark)',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '2px',
            padding: '8px 14px',
            cursor: 'pointer',
          }}
        >
          CLOSE ×
        </button>
      </div>

      {/* Main Split Content: Large Image Left + Event Details Right */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          overflowY: 'auto',
        }}
      >
        {/* Left Image Pane */}
        <div
          style={{
            position: 'relative',
            height: '100%',
            overflow: 'hidden',
            background: 'var(--bg)',
            borderRight: '1px solid var(--border)',
          }}
        >
          <img
            src={event.image}
            alt={event.title}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: '2px',
            }}
          />
        </div>

        {/* Right Info Pane */}
        <div
          style={{
            padding: '2.25rem 2.5rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '1.5rem',
            background: 'var(--surface)',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-block',
                background: 'var(--accent-strong)',
                border: '1px solid var(--accent)',
                color: 'var(--ink-on-dark)',
                fontFamily: 'var(--font-got)',
                fontWeight: 700,
                fontSize: '10px',
                letterSpacing: '0.16em',
                padding: '4px 10px',
                borderRadius: '2px',
                textTransform: 'uppercase',
                marginBottom: '14px',
              }}
            >
              {event.category}
            </span>

            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontWeight: 500,
                fontSize: 'clamp(30px, 3.8vw, 52px)',
                lineHeight: 1.06,
                marginBottom: '22px',
                color: 'var(--ink-on-dark)',
              }}
            >
              {event.title}
            </h2>

            {/* Ruled Spec Rows matching uploaded reference */}
            <div style={{ display: 'grid', borderTop: '1px solid var(--border)', marginBottom: '20px' }}>
              {[
                { label: 'CATEGORY', value: event.category },
                { label: 'TIMING', value: `${event.day} · ${event.time}` },
                { label: 'LOCATION', value: event.venue },
                { label: 'PRIZE POOL', value: event.prizePool },
              ].map((row) => (
                <div
                  key={row.label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: '1rem',
                    paddingBlock: '10px',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      letterSpacing: '0.16em',
                      textTransform: 'uppercase',
                      color: 'var(--muted)',
                    }}
                  >
                    {row.label}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-got)',
                      fontSize: '12px',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: row.label === 'PRIZE POOL' ? 'var(--accent)' : 'var(--ink-on-dark)',
                      textAlign: 'right',
                    }}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            <p
              style={{
                color: 'var(--muted)',
                fontFamily: 'var(--font-serif)',
                fontSize: '18px',
                lineHeight: 1.55,
                marginBottom: '22px',
              }}
            >
              {event.description}
            </p>

            {/* Interactive "I AM COMING" button */}
            <button
              type="button"
              onClick={toggleComing}
              style={{
                width: '100%',
                fontFamily: 'var(--font-got)',
                fontWeight: 700,
                fontSize: '12px',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                padding: '13px 18px',
                borderRadius: '2px',
                cursor: 'pointer',
                color: 'var(--ink-on-dark)',
                background: isComing ? 'var(--raised)' : 'var(--accent-strong)',
                border: '1px solid var(--accent)',
              }}
            >
              {isComing ? '✓ I AM COMING · SPOT SAVED' : 'I AM COMING'}
            </button>
          </div>

          {/* Bottom Prev / Next Controls */}
          <nav
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '10px',
              paddingTop: '14px',
              borderTop: '1px solid var(--border)',
            }}
          >
            <button
              type="button"
              onClick={() => onSelect((activeIndex - 1 + events.length) % events.length)}
              style={{
                fontFamily: 'var(--font-got)',
                fontWeight: 700,
                fontSize: '11px',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: 'var(--ink-on-dark)',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: '2px',
                padding: '10px 16px',
                cursor: 'pointer',
              }}
            >
              ← PREV
            </button>
            <button
              type="button"
              onClick={() => onSelect((activeIndex + 1) % events.length)}
              style={{
                fontFamily: 'var(--font-got)',
                fontWeight: 700,
                fontSize: '11px',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: 'var(--ink-on-dark)',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: '2px',
                padding: '10px 16px',
                cursor: 'pointer',
              }}
            >
              NEXT →
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}
