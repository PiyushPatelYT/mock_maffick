'use client';

import dynamic from 'next/dynamic';

const CastleExperience = dynamic(() => import('../../castle/components/CastleExperience'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        height: '100vh',
        width: '100vw',
        background: 'var(--bg)',
        display: 'grid',
        placeItems: 'center',
        color: 'var(--gold)',
        fontFamily: 'var(--font-got)',
        letterSpacing: '0.18em',
        fontSize: '0.85rem',
      }}
    >
      SUMMONING THE CITADEL…
    </div>
  ),
});

export default function TimelinePage() {
  return <CastleExperience />;
}
