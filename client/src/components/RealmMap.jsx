import { useState } from 'react';
import { MapPin, Compass, Clock, Shield } from 'lucide-react';

const MAP_LOCATIONS = [
  {
    id: 'throne-arena',
    name: 'Throne Arena (Main Stage)',
    zone: 'Central Realm • Main Ground',
    house: 'House Targaryen & Pro-Night',
    x: 48,
    y: 44,
    timings: '11:00 AM – 11:00 PM',
    details: 'Primary hub for Pro-Night headliner concerts, Battle of Bands, Dance Finals, and the Crown Fashion Showcase.',
  },
  {
    id: 'open-air',
    name: 'Open Air Theatre',
    zone: 'Courtyard Quarter',
    house: 'House Lannister & Night’s Watch',
    x: 29,
    y: 56,
    timings: '10:00 AM – 08:30 PM',
    details: 'Acoustic amphitheatre hosting Nukkad Natak street plays, mono-acting, and twilight Open Mic poetry.',
  },
  {
    id: 'citadel-gallery',
    name: 'Citadel Art Gallery',
    zone: 'Academic Block East',
    house: 'House of the Old Gods & Fiery Heart',
    x: 68,
    y: 34,
    timings: '10:00 AM – 06:00 PM',
    details: 'Exhibition hall for Sigil Forge murals, live sketching, digital art, and short-film screenings.',
  },
  {
    id: 'storm-arena',
    name: 'Storm Arena (Sports & Esports)',
    zone: 'Sports Complex',
    house: 'House Baratheon',
    x: 74,
    y: 66,
    timings: '09:30 AM – 07:00 PM',
    details: 'LAN gaming arena for Valorant, BGMI, FIFA, alongside outdoor athletics and team tournaments.',
  },
  {
    id: 'feast-street',
    name: 'Feast Street & Night Bazaar',
    zone: 'Central Promenade',
    house: 'All 8 Houses',
    x: 46,
    y: 68,
    timings: '10:00 AM – 11:30 PM',
    details: 'Culinary stalls, late-night feasts, merch smithy, and hangout pavilions.',
  },
  {
    id: 'gate-swords',
    name: 'Gate of Swords (Entry & Pass Desk)',
    zone: 'MANIT Main Gate',
    house: 'Royal Guard',
    x: 17,
    y: 32,
    timings: '08:00 AM – 09:00 PM',
    details: 'Delegate card verification, QR wristband check-in, and outstation welcome desk.',
  },
  {
    id: 'ravens-keep',
    name: 'Raven’s Keep (Delegate Stay)',
    zone: 'Hostel Zone',
    house: 'Hospitality Guild',
    x: 83,
    y: 24,
    timings: '24×7 Check-in',
    details: 'Designated on-campus accommodation blocks with warden support and shuttle access for outstation delegates.',
  },
];

export default function RealmMap() {
  const [active, setActive] = useState(MAP_LOCATIONS[0]);

  return (
    <div className="grid-2" style={{ gap: '1.75rem', alignItems: 'stretch' }}>
      {/* Interactive SVG Map */}
      <div
        className="got-card"
        style={{
          padding: '1rem',
          minHeight: '420px',
          position: 'relative',
          overflow: 'hidden',
          background: 'radial-gradient(circle at 50% 45%, #171410 0%, #090a0d 85%)',
        }}
      >
        <svg
          viewBox="0 0 100 78"
          style={{ width: '100%', height: '100%', minHeight: '380px', display: 'block' }}
          aria-label="Interactive Maffick 26 MANIT Campus Map"
        >
          {/* Grid & Contour Lines */}
          <defs>
            <pattern id="mapGrid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(201,162,39,0.08)" strokeWidth="0.2" />
            </pattern>
          </defs>
          <rect width="100" height="78" fill="url(#mapGrid)" />

          {/* Stylized Topographic Roads */}
          <path
            d="M 17 32 Q 34 38 48 44 T 74 66"
            fill="none"
            stroke="rgba(201,162,39,0.3)"
            strokeWidth="0.6"
            strokeDasharray="1.4 1.2"
          />
          <path
            d="M 29 56 Q 48 52 68 34 T 83 24"
            fill="none"
            stroke="rgba(201,162,39,0.28)"
            strokeWidth="0.5"
            strokeDasharray="1.4 1.2"
          />
          <path
            d="M 48 44 L 46 68"
            fill="none"
            stroke="rgba(201,162,39,0.25)"
            strokeWidth="0.5"
          />

          {/* Compass Watermark */}
          <g transform="translate(88, 66)" opacity="0.45">
            <circle cx="0" cy="0" r="6" fill="none" stroke="#C9A227" strokeWidth="0.35" />
            <path d="M 0 -7 L 1.2 -1.2 L 7 0 L 1.2 1.2 L 0 7 L -1.2 1.2 L -7 0 L -1.2 -1.2 Z" fill="#C9A227" />
            <text x="0" y="-8.2" textAnchor="middle" fill="#EBD078" fontSize="2.6" fontFamily="Cinzel, serif">N</text>
          </g>

          {/* Location Pins */}
          {MAP_LOCATIONS.map((loc) => {
            const isSelected = active.id === loc.id;
            return (
              <g
                key={loc.id}
                transform={`translate(${loc.x}, ${loc.y})`}
                onClick={() => setActive(loc)}
                style={{ cursor: 'pointer' }}
              >
                {isSelected && (
                  <circle cx="0" cy="0" r="4.6" fill="rgba(201,162,39,0.22)" stroke="#EBD078" strokeWidth="0.35" />
                )}
                <circle
                  cx="0"
                  cy="0"
                  r={isSelected ? '2.4' : '1.8'}
                  fill={isSelected ? '#EBD078' : '#8B1E1E'}
                  stroke="#FFF5D6"
                  strokeWidth="0.45"
                />
                <text
                  x="0"
                  y="4.8"
                  textAnchor="middle"
                  fill={isSelected ? '#EBD078' : '#EAE2D0'}
                  fontSize="2.5"
                  fontWeight={isSelected ? '700' : '500'}
                  fontFamily="Cinzel, serif"
                >
                  {loc.name.split(' (')[0]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Map Inspector Panel */}
      <div className="got-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.25rem' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span className="wax-seal"><Compass size={13} /> {active.zone}</span>
            <span className="t-micro" style={{ fontSize: '0.68rem' }}>TAP PIN TO INSPECT</span>
          </div>

          <h3 className="t-h3" style={{ fontSize: '1.6rem', marginBottom: '0.4rem' }}>{active.name}</h3>
          <p className="t-micro" style={{ color: 'var(--ash)', marginBottom: '1rem' }}>
            <Shield size={13} style={{ verticalAlign: 'middle', marginRight: '0.35rem', color: 'var(--gold)' }} />
            Governed by: {active.house}
          </p>
          <p className="t-body" style={{ marginBottom: '1.25rem' }}>{active.details}</p>

          <p style={{ fontFamily: 'var(--font-ui)', fontSize: '0.88rem', color: 'var(--gold-bright)', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <Clock size={15} /> Active Hours: {active.timings}
          </p>
        </div>

        <div style={{ borderTop: '1px solid var(--gold-dim)', paddingTop: '1rem' }}>
          <p className="t-micro" style={{ fontSize: '0.65rem', marginBottom: '0.6rem' }}>QUICK JUMP LOCATIONS</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {MAP_LOCATIONS.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => setActive(loc)}
                className={active.id === loc.id ? 'btn-valyrian' : 'btn-obsidian'}
                style={{ padding: '0.4rem 0.7rem', fontSize: '0.66rem' }}
              >
                <MapPin size={12} /> {loc.name.split(' (')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
