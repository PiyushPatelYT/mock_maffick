'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useSwordAudio } from '../hooks/useSwordAudio';
import TransitionLink from './transition/TransitionLink';
import { TRANSITION_CONFIG } from './transition/transition.config';

const NAV_ITEMS = [
  { href: '/', label: 'HOME' },
  { href: '/competition', label: 'COMPETITION' },
  { href: '/events', label: 'EVENTS' },
  { href: '/timeline', label: 'TIMELINE' },
  { href: '/contact', label: 'CONTACT US' },
];

const INITIAL_DELAY_MS = 700;
const REVEAL_DURATION_MS = 1750;
const COVER_DURATION_MS = 1550;

export default function SwordNavbar() {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const { playDraw, playSheath } = useSwordAudio(0.28);

  // States: 'COVERED' | 'REVEALING' | 'REVEALED' | 'COVERING'
  const [animState, setAnimState] = useState('COVERED');
  const [offscreenX, setOffscreenX] = useState(1400);
  const scabbardRef = useRef(null);
  const timerRef = useRef(null);

  const isRevealed = animState === 'REVEALED';
  const isAnimating = animState === 'REVEALING' || animState === 'COVERING';

  // Dynamically calculate exact distance to move scabbard completely off-screen right
  const updateOffscreenDistance = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (scabbardRef.current) {
      const rect = scabbardRef.current.getBoundingClientRect();
      // Compute base left (when translateX is 0) or fallback using window.innerWidth
      const dist = Math.max(window.innerWidth - rect.left + 120, window.innerWidth + 120);
      setOffscreenX(dist);
    } else {
      setOffscreenX(window.innerWidth + 160);
    }
  }, []);

  useEffect(() => {
    updateOffscreenDistance();
    window.addEventListener('resize', updateOffscreenDistance);
    return () => window.removeEventListener('resize', updateOffscreenDistance);
  }, [updateOffscreenDistance]);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const triggerReveal = useCallback(() => {
    if (isAnimating || animState === 'REVEALED') return;
    clearTimer();
    updateOffscreenDistance();
    setAnimState('REVEALING');
    playDraw();
    timerRef.current = setTimeout(() => {
      setAnimState('REVEALED');
      timerRef.current = null;
    }, prefersReduced ? 120 : REVEAL_DURATION_MS);
  }, [animState, clearTimer, isAnimating, playDraw, prefersReduced, updateOffscreenDistance]);

  const triggerCover = useCallback(() => {
    if (isAnimating || animState !== 'REVEALED') return;
    clearTimer();
    setAnimState('COVERING');
    playSheath();
    timerRef.current = setTimeout(() => {
      setAnimState('COVERED');
      timerRef.current = null;
    }, prefersReduced ? 120 : COVER_DURATION_MS);
  }, [animState, clearTimer, isAnimating, playSheath, prefersReduced]);

  // Automatic opening animation ~700ms after page load
  useEffect(() => {
    const startId = setTimeout(() => {
      updateOffscreenDistance();
      setAnimState('REVEALING');
      playDraw();
      timerRef.current = setTimeout(() => {
        setAnimState('REVEALED');
        timerRef.current = null;
      }, prefersReduced ? 120 : REVEAL_DURATION_MS);
    }, prefersReduced ? 100 : INITIAL_DELAY_MS);

    return () => {
      clearTimeout(startId);
      clearTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSwordHandleClick = () => {
    if (isAnimating) return;
    if (isRevealed) {
      triggerCover();
    } else {
      triggerReveal();
    }
  };

  const scabbardOffscreen = animState === 'REVEALING' || animState === 'REVEALED';

  return (
    <header className="sword-nav-shell">
      <div className="container sword-nav-bar">
        {/* Left Brand with Maffick Logo */}
        <TransitionLink href="/" className="sword-brand" aria-label="Maffick 27 Home">
          <img src="/uploads/maffick-logo.png" alt="Maffick Logo" className="sword-brand-logo" />
          <span className="sword-brand-main">MAFFICK</span>
          <span className="sword-brand-year">’27</span>
        </TransitionLink>

        {/* Center Stationary Sword + Animated Scabbard Stage */}
        <nav aria-label="Primary navigation" className="sword-stage">
          <div className="sword-art">
            {/* LAYER 1: Stationary Sword (never moves; contained and centered) */}
            <img
              src="/sword/sword.png"
              alt="Ornate medieval sword"
              className="sword-stationary-img"
            />

            {/* Interactive Handle Button over the grip */}
            <button
              type="button"
              onClick={handleSwordHandleClick}
              disabled={isAnimating}
              aria-expanded={isRevealed}
              aria-busy={isAnimating}
              aria-label={
                isRevealed
                  ? 'Sheathe sword and hide navigation'
                  : 'Unsheathe sword and reveal navigation'
              }
              title={isRevealed ? 'Click handle to cover sword' : 'Click handle to reveal navigation'}
              className="sword-handle-hitbox"
            />

            {/* LAYER 2: Real navigation links over the blade */}
            <AnimatePresence>
              {isRevealed && (
                <>
                  <motion.div
                    className="sword-blade-mask"
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: prefersReduced ? 0.1 : 0.25 }}
                  />
                  <motion.ul
                    className="sword-blade-links"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: prefersReduced ? 0.1 : 0.25 }}
                  >
                    {NAV_ITEMS.map((item, idx) => {
                      const active = pathname === item.href;
                      return (
                        <motion.li
                          key={item.href}
                          style={{ position: 'relative' }}
                          initial={{ opacity: 0, y: 3 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ delay: prefersReduced ? 0 : idx * 0.06, duration: 0.28 }}
                        >
                          <TransitionLink
                            href={item.href}
                            className={`sword-link ${active ? 'is-active' : ''}`}
                            style={{ position: 'relative', zIndex: 1, display: 'inline-block' }}
                            aria-current={active ? 'page' : undefined}
                          >
                            {active && (
                              <motion.span
                                layoutId="nav-active-blob"
                                className="sword-link-blob"
                                transition={
                                  prefersReduced
                                    ? { duration: 0 }
                                    : { type: 'spring', stiffness: 340, damping: 20, mass: 0.85 }
                                }
                              />
                            )}
                            {item.label}
                          </TransitionLink>
                        </motion.li>
                      );
                    })}
                  </motion.ul>
                </>
              )}
            </AnimatePresence>

            {/* LAYER 3: Scabbard slides off the blade. Sheath artwork is unchanged. */}
            <motion.img
              ref={scabbardRef}
              src="/sword/scabbard.png"
              alt=""
              aria-hidden="true"
              className="sword-scabbard-layer"
              initial={{ x: 0 }}
              animate={{ x: scabbardOffscreen ? offscreenX : 0 }}
              transition={{
                duration: prefersReduced
                  ? 0.12
                  : scabbardOffscreen
                    ? REVEAL_DURATION_MS / 1000
                    : COVER_DURATION_MS / 1000,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </div>
        </nav>
      </div>

      {/* Responsive Mobile Link Strip (shown below sword on narrow screens when revealed) */}
      <AnimatePresence>
        {isRevealed && (
          <motion.ul
            className="sword-mobile-links"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <TransitionLink
                    href={item.href}
                    className={`sword-link ${active ? 'is-active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                  >
                    {item.label}
                  </TransitionLink>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
