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
        borderTop: '1px solid var(--border)',
        paddingBlock: '3rem',
        textAlign: 'center',
        background: 'var(--bg)',
      }}
    >
      <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.9rem' }}>
        <p style={{ fontFamily: 'var(--font-got)', fontSize: '1.35rem', color: 'var(--text)' }}>
          Maffick ’27, MANIT Bhopal
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.35rem', justifyContent: 'center' }}>
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className="meta-label" style={{ textDecoration: 'none', color: 'var(--gold)' }}>
              {item.label}
            </Link>
          ))}
        </div>
        <p style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>
          Forged in Obsidian, Crimson &amp; Gold • MANIT Campus, Link Road No. 3, Bhopal
        </p>
      </div>
    </footer>
  );
}
