'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useSwordAudio } from '../hooks/useSwordAudio';

const NAV_ITEMS = [
  { href: '/', label: 'HOME' },
  { href: '/competition', label: 'COMPETITION' },
  { href: '/events', label: 'EVENTS' },
  { href: '/timeline', label: 'TIMELINE' },
  { href: '/contact', label: 'CONTACT US' },
];

const DRAW_DURATION_MS = 1650;
const SHEATH_DURATION_MS = 1450;
const INITIAL_DELAY_MS = 650;

export default function SwordNavbar() {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const { isMuted, toggleMute, playDraw, playSheath } = useSwordAudio(0.28);

  // States: 'SHEATHED' | 'DRAWING' | 'DRAWN' | 'SHEATHING'
  const [animState, setAnimState] = useState('SHEATHED');
  const timerRef = useRef(null);

  const isDrawn = animState === 'DRAWN';
  const isAnimating = animState === 'DRAWING' || animState === 'SHEATHING';

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const triggerDraw = useCallback(() => {
    if (animState === 'DRAWING' || animState === 'DRAWN' || animState === 'SHEATHING') return;
    clearPendingTimer();
    setAnimState('DRAWING');
    playDraw();
    timerRef.current = setTimeout(() => {
      setAnimState('DRAWN');
      timerRef.current = null;
    }, prefersReduced ? 150 : DRAW_DURATION_MS);
  }, [animState, clearPendingTimer, playDraw, prefersReduced]);

  const triggerSheath = useCallback(() => {
    if (animState !== 'DRAWN') return;
    clearPendingTimer();
    setAnimState('SHEATHING');
    playSheath();
    timerRef.current = setTimeout(() => {
      setAnimState('SHEATHED');
      timerRef.current = null;
    }, prefersReduced ? 150 : SHEATH_DURATION_MS);
  }, [animState, clearPendingTimer, playSheath, prefersReduced]);

  // Initial load: sword inside scabbard, then draw automatically after ~650ms
  useEffect(() => {
    const startTimer = setTimeout(() => {
      setAnimState('DRAWING');
      playDraw();
      timerRef.current = setTimeout(() => {
        setAnimState('DRAWN');
        timerRef.current = null;
      }, prefersReduced ? 150 : DRAW_DURATION_MS);
    }, prefersReduced ? 100 : INITIAL_DELAY_MS);

    return () => {
      clearTimeout(startTimer);
      clearPendingTimer();
    };
    // Run once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSwordClick = () => {
    if (isAnimating) return;
    if (isDrawn) {
      triggerSheath();
    } else {
      triggerDraw();
    }
  };

  const bladeVisible = animState === 'DRAWING' || animState === 'DRAWN';

  return (
    <header className="sword-nav-shell">
      <div className="container sword-nav-bar">
        {/* Left Brand */}
        <Link href="/" className="sword-brand" aria-label="Maffick 27 Home">
          <span className="sword-brand-main">MAFFICK</span>
          <span className="sword-brand-year">’27</span>
        </Link>

        {/* Center Interactive Sword Navigation */}
        <nav aria-label="Primary navigation" className="sword-stage">
          {/* Stationary Scabbard Layer */}
          <motion.img
            src="/sword/scabbard.png"
            alt=""
            aria-hidden="true"
            className="sword-scabbard"
            animate={{
              opacity: isDrawn ? 0.16 : 0.96,
            }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          />

          {/* Handle Button (stays on left, toggles draw / sheath) */}
          <motion.button
            type="button"
            onClick={handleSwordClick}
            disabled={isAnimating}
            aria-expanded={isDrawn}
            aria-busy={isAnimating}
            aria-label={
              isDrawn
                ? 'Sheathe sword and hide navigation'
                : 'Draw sword and reveal navigation'
            }
            title={isDrawn ? 'Click handle to sheathe sword' : 'Click handle to draw sword'}
            className="sword-handle-btn"
            whileHover={!isAnimating ? { scale: 1.04 } : undefined}
            whileTap={!isAnimating ? { scale: 0.97 } : undefined}
          >
            <img src="/sword/handle.png" alt="Ornate sword handle" className="sword-handle-img" />
          </motion.button>

          {/* Blade Track (Left -> Right unsheathing, Right -> Left sheathing) */}
          <div className="sword-blade-track">
            <motion.div
              className="sword-blade-runner"
              initial={{ x: '-102%' }}
              animate={{ x: bladeVisible ? '0%' : '-102%' }}
              transition={{
                duration: prefersReduced
                  ? 0.15
                  : bladeVisible
                    ? DRAW_DURATION_MS / 1000
                    : SHEATH_DURATION_MS / 1000,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <img src="/sword/blade.png" alt="" aria-hidden="true" className="sword-blade-img" />

              {/* Metallic reflection shimmer during drawing */}
              {animState === 'DRAWING' && !prefersReduced && (
                <motion.div
                  aria-hidden="true"
                  className="sword-glint"
                  initial={{ x: '-60%' }}
                  animate={{ x: '140%' }}
                  transition={{ duration: 1.35, ease: 'easeInOut' }}
                />
              )}
            </motion.div>

            {/* Navigation Labels Revealed on the Drawn Blade */}
            <AnimatePresence>
              {isDrawn && (
                <motion.ul
                  className="sword-links"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReduced ? 0.1 : 0.35 }}
                >
                  {NAV_ITEMS.map((item, idx) => {
                    const active = pathname === item.href;
                    return (
                      <motion.li
                        key={item.href}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -3 }}
                        transition={{ delay: prefersReduced ? 0 : idx * 0.055, duration: 0.28 }}
                      >
                        <Link
                          href={item.href}
                          className={`sword-link ${active ? 'is-active' : ''}`}
                          aria-current={active ? 'page' : undefined}
                        >
                          {item.label}
                        </Link>
                      </motion.li>
                    );
                  })}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Right Audio Mute/Unmute Control */}
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute sword audio' : 'Mute sword audio'}
          title={isMuted ? 'Unmute sword sound' : 'Mute sword sound'}
          className="sword-audio-btn"
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      </div>

      {/* Responsive Mobile Link Strip (shown below sword on narrow screens when drawn) */}
      <AnimatePresence>
        {isDrawn && (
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
                  <Link
                    href={item.href}
                    className={`sword-link ${active ? 'is-active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
