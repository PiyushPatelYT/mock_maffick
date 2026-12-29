'use client';

import { useEffect, useRef } from 'react';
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
  const isOpen = activeIndex >= 0 && activeIndex < events.length;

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
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        overflowY: 'auto',
        transition: reducedMotion ? 'none' : 'opacity 0.3s ease',
      }}
    >
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        aria-label="Close"
        style={{
          position: 'fixed',
          right: '18px',
          top: '88px',
          zIndex: 82,
          fontFamily: 'var(--font-got)',
          fontWeight: 700,
          fontSize: '11px',
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: 'var(--ink-on-dark)',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '2px',
          padding: '10px 16px',
          cursor: 'pointer',
        }}
      >
        Close ×
      </button>

      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          padding: '7rem 4vw 2rem',
          minHeight: 0,
        }}
      >
        <img
          src={event.image}
          alt={event.title}
          style={{
            maxWidth: '100%',
            maxHeight: '76vh',
            objectFit: 'contain',
            border: '1px solid var(--border)',
            borderRadius: '2px',
          }}
        />
      </div>

      <div
        style={{
          padding: '6rem 5vw 4rem 2vw',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <span
          style={{
            alignSelf: 'flex-start',
            background: 'var(--accent-strong)',
            border: '1px solid var(--accent)',
            color: 'var(--ink-on-dark)',
            fontFamily: 'var(--font-got)',
            fontWeight: 700,
            fontSize: '11px',
            letterSpacing: '0.16em',
            padding: '4px 10px',
            borderRadius: '2px',
            textTransform: 'uppercase',
          }}
        >
          {event.category}
        </span>

        <h2
          style={{
            fontFamily: 'var(--font-serif)',
            fontWeight: 500,
            fontSize: 'clamp(32px, 4.6vw, 62px)',
            lineHeight: 1.05,
            margin: '16px 0 22px',
            color: 'var(--ink-on-dark)',
          }}
        >
          {event.title}
        </h2>

        <dl
          style={{
            display: 'grid',
            gridTemplateColumns: 'auto 1fr',
            gap: '10px 20px',
            marginBottom: '20px',
          }}
        >
          <dt
            style={{
              color: 'var(--accent)',
              fontFamily: 'var(--font-got)',
              fontWeight: 700,
              fontSize: '11px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              paddingTop: '5px',
            }}
          >
            When
          </dt>
          <dd style={{ margin: 0, fontSize: '20px', fontFamily: 'var(--font-serif)' }}>
            {event.day} · {event.time}
          </dd>

          <dt
            style={{
              color: 'var(--accent)',
              fontFamily: 'var(--font-got)',
              fontWeight: 700,
              fontSize: '11px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              paddingTop: '5px',
            }}
          >
            Venue
          </dt>
          <dd style={{ margin: 0, fontSize: '20px', fontFamily: 'var(--font-serif)' }}>
            {event.venue}
          </dd>

          <dt
            style={{
              color: 'var(--accent)',
              fontFamily: 'var(--font-got)',
              fontWeight: 700,
              fontSize: '11px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              paddingTop: '5px',
            }}
          >
            No.
          </dt>
          <dd style={{ margin: 0, fontSize: '20px', fontFamily: 'var(--font-serif)', color: 'var(--accent)' }}>
            {String(activeIndex + 1).padStart(2, '0')} of {events.length}
          </dd>
        </dl>

        <p style={{ color: 'var(--muted)', maxWidth: '44ch', fontFamily: 'var(--font-serif)', fontSize: '18px' }}>
          {event.description}
        </p>

        <nav style={{ display: 'flex', gap: '10px', marginTop: '28px' }}>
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
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '2px',
              padding: '11px 16px',
              cursor: 'pointer',
            }}
          >
            ← Previous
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
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '2px',
              padding: '11px 16px',
              cursor: 'pointer',
            }}
          >
            Next →
          </button>
        </nav>
      </div>
    </div>
  );
}
