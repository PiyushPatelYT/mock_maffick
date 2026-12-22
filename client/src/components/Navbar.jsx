'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  { href: '/', label: 'Home' },
  { href: '/competition', label: 'Competition' },
  { href: '/events', label: 'Events' },
  { href: '/timeline', label: 'Timeline' },
  { href: '/contact', label: 'Contact Us' },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <motion.nav
      className="top-nav"
      initial={{ y: -64, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      <div className="container top-nav-inner">
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', flexShrink: 0 }}>
          <span style={{ fontFamily: 'var(--font-hero)', fontSize: '1.35rem', color: '#fff', letterSpacing: '0.04em' }}>
            MAFFICK
          </span>
          <motion.span
            whileHover={{ scale: 1.08 }}
            style={{
              background: 'linear-gradient(135deg, #dc2626, #7c3aed)',
              color: '#fff',
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
              fontSize: '0.72rem',
              padding: '0.15rem 0.45rem',
              borderRadius: '4px',
            }}
          >
            ’27
          </motion.span>
        </Link>

        <ul className="nav-menu">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href} style={{ position: 'relative' }}>
                <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.15 }}>
                  <Link href={item.href} className={isActive ? 'active' : ''} style={{ paddingBlock: '0.35rem', display: 'inline-block' }}>
                    {item.label}
                  </Link>
                </motion.div>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-bar"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: '-2px',
                      height: '2px',
                      background: 'linear-gradient(90deg, #dc2626, #a855f7)',
                      boxShadow: '0 0 10px rgba(220, 38, 38, 0.8)',
                      borderRadius: '2px',
                    }}
                  />
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </motion.nav>
  );
}
