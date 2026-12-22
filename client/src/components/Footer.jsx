import Link from 'next/link';

const NAV_ITEMS = [
  { href: '/', label: 'Home' },
  { href: '/competition', label: 'Competition' },
  { href: '/events', label: 'Events' },
  { href: '/timeline', label: 'Timeline' },
  { href: '/contact', label: 'Contact Us' },
];

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid rgba(124, 58, 237, 0.35)',
        paddingBlock: '3rem',
        textAlign: 'center',
        background: 'linear-gradient(180deg, #06091e 0%, #030510 100%)',
      }}
    >
      <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.9rem' }}>
        <p style={{ fontFamily: 'var(--font-got)', fontSize: '1.35rem', color: '#fff' }}>
          Maffick ’27, MANIT Bhopal
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.35rem', justifyContent: 'center' }}>
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className="meta-label" style={{ textDecoration: 'none', color: '#cbd5e1' }}>
              {item.label}
            </Link>
          ))}
        </div>
        <p style={{ color: '#94a3b8', fontSize: '0.84rem' }}>
          Forged in Dark Blue, Crimson Red & Royal Purple • MANIT Campus, Link Road No. 3, Bhopal
        </p>
      </div>
    </footer>
  );
}
