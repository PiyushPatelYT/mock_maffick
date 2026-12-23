'use client';

import { useEffect, useState } from 'react';
import { Share2, Check } from 'lucide-react';

export default function CountdownTimer({ targetDate = '2027-02-12T10:00:00+05:30' }) {
  const [left, setLeft] = useState({ days: '52', hrs: '09', min: '40', sec: '00' });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const target = new Date(targetDate).getTime();
    const update = () => {
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setLeft({
        days: String(d).padStart(2, '0'),
        hrs: String(h).padStart(2, '0'),
        min: String(m).padStart(2, '0'),
        sec: String(s).padStart(2, '0'),
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  const handleShare = () => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flexWrap: 'wrap' }}>
        <span className="countdown-label">
          <span className="countdown-dot" aria-hidden="true" />
          DAY ONE BEGINS IN
        </span>
        <button
          type="button"
          onClick={handleShare}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            background: 'rgba(15, 16, 42, 0.72)',
            border: '1px solid rgba(168, 85, 247, 0.4)',
            color: '#e2dff0',
            padding: '0.28rem 0.7rem',
            borderRadius: '2px',
            fontFamily: 'var(--font-got)',
            fontSize: '0.62rem',
            fontWeight: 700,
            letterSpacing: '0.14em',
            cursor: 'pointer',
          }}
        >
          {copied ? <Check size={12} /> : <Share2 size={12} />}
          {copied ? 'COPIED LINK' : 'SHARE'}
        </button>
      </div>

      <div className="countdown-grid">
        {[
          { val: left.days, unit: 'DAYS' },
          { val: left.hrs, unit: 'HOURS' },
          { val: left.min, unit: 'MINS' },
          { val: left.sec, unit: 'SECS' },
        ].map((item) => (
          <div key={item.unit} className="countdown-box">
            <div className="countdown-num">{item.val}</div>
            <div className="countdown-unit">{item.unit}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
