import { X, Calendar, MapPin, Trophy } from 'lucide-react';
import SigilIcon from './SigilIcon';

export default function HouseEventsModal({ house, events, onClose }) {
  if (!house) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgba(4, 4, 6, 0.84)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem',
      }}
    >
      <div
        className="got-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(100%, 760px)',
          maxHeight: '85vh',
          overflowY: 'auto',
          borderColor: house.accentColor || 'var(--gold)',
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close house modal"
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'transparent',
            border: '1px solid var(--gold-dim)',
            color: 'var(--parchment)',
            width: '36px',
            height: '36px',
            borderRadius: '4px',
            cursor: 'pointer',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
          {house.bannerImage ? (
            <img
              src={house.bannerImage}
              alt={house.name}
              style={{
                width: '56px',
                height: '76px',
                objectFit: 'cover',
                borderRadius: '4px',
                border: `1px solid ${house.accentColor || '#C9A227'}`,
              }}
            />
          ) : (
            <SigilIcon name={house.sigilName} size={30} color={house.accentColor || '#EBD078'} />
          )}
          <div>
            <p className="t-micro" style={{ color: house.accentColor || 'var(--gold)' }}>
              {house.archetype} • “{house.motto}”
            </p>
            <h3 className="t-h3" style={{ fontSize: '1.65rem' }}>{house.name}</h3>
          </div>
        </div>

        <p className="t-body" style={{ marginBottom: '1.5rem' }}>{house.description}</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {events.length === 0 ? (
            <p className="t-body">Trials for this house will be proclaimed soon.</p>
          ) : (
            events.map((ev) => (
              <div
                key={ev._id}
                style={{
                  background: 'rgba(8, 9, 13, 0.75)',
                  border: '1px solid rgba(201, 162, 39, 0.22)',
                  borderRadius: '6px',
                  padding: '1.15rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                  <div>
                    <span className="t-micro" style={{ fontSize: '0.68rem' }}>{ev.category}</span>
                    <h4 className="t-h3" style={{ fontSize: '1.2rem', marginTop: '0.15rem' }}>{ev.title}</h4>
                  </div>
                  <span className="wax-seal">{ev.status}</span>
                </div>
                <p className="t-body" style={{ fontSize: '0.98rem', marginTop: '0.5rem' }}>
                  {ev.description}
                </p>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    marginTop: '0.85rem',
                    fontFamily: 'var(--font-ui)',
                    fontSize: '0.8rem',
                    color: 'var(--ash)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Calendar size={14} color="#C9A227" /> {ev.day} • {ev.time}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <MapPin size={14} color="#C9A227" /> {ev.venue}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Trophy size={14} color="#C9A227" /> Prize: {ev.prizePool}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
