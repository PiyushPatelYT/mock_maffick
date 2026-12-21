import { useState } from 'react';
import { Crown } from 'lucide-react';

export default function RoyalPassCard({
  cardTitle = 'Maffick ’26',
  holderPlaceholder = 'Your Name Here',
  footerLabel = 'Delegate Card • MANIT Bhopal',
  price = 'TBA',
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 14, y: px * 16 });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      style={{
        perspective: '1000px',
        width: 'min(100%, 420px)',
        marginInline: 'auto',
      }}
    >
      <div
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: 'transform 0.18s ease-out',
          background:
            'linear-gradient(135deg, #171820 0%, #0a0b0f 55%, #1e1510 100%)',
          border: '1px solid rgba(201, 162, 39, 0.55)',
          borderRadius: '10px',
          padding: '2rem',
          boxShadow:
            '0 25px 60px rgba(0, 0, 0, 0.8), inset 0 0 40px rgba(201, 162, 39, 0.08)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 20% 20%, rgba(235, 208, 120, 0.14), transparent 55%)',
            pointerEvents: 'none',
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.25rem' }}>
          <span className="t-micro" style={{ fontSize: '0.72rem' }}>ROYAL SEAL</span>
          <Crown size={24} color="#EBD078" />
        </div>

        <p className="t-h3" style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
          {cardTitle}
        </p>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '1.2rem', color: 'var(--parchment)', opacity: 0.9 }}>
          {holderPlaceholder}
        </p>

        <div
          style={{
            marginTop: '2.25rem',
            paddingTop: '1rem',
            borderTop: '1px solid rgba(201,162,39,0.25)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontFamily: 'var(--font-ui)', fontSize: '0.78rem', color: 'var(--ash)' }}>
            {footerLabel}
          </span>
          <span className="wax-seal">PASS: {price}</span>
        </div>
      </div>
    </div>
  );
}
