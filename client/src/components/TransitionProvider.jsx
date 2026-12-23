'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { TRANSITION_CONFIG } from '../config/transitionConfig';

const TransitionContext = createContext({
  isTransitioning: false,
  direction: 1,
  navigateWithTransition: () => {},
});

export function usePageTransition() {
  return useContext(TransitionContext);
}

const LAYER_COLORS = ['var(--background)', 'var(--secondary)', 'var(--primary)'];

export default function TransitionProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();

  const [phase, setPhase] = useState('idle'); // 'idle' | 'covering' | 'covered' | 'revealing'
  const [origin, setOrigin] = useState({ x: 50, y: 50, unit: '%' });
  const [direction, setDirection] = useState(1);
  const [reducedFade, setReducedFade] = useState(false);

  const isTransitioning = phase !== 'idle' || reducedFade;
  const pathnameResolvers = useRef([]);
  const prevPathnameRef = useRef(pathname);

  // Resolve waiting navigation promises when pathname changes
  useEffect(() => {
    if (pathname !== prevPathnameRef.current) {
      prevPathnameRef.current = pathname;
      const resolvers = pathnameResolvers.current.splice(0);
      resolvers.forEach((resolve) => resolve());
    }
  }, [pathname]);

  // Support browser back/forward popstate with subtle reveal
  useEffect(() => {
    const onPopState = () => {
      if (prefersReduced) {
        setReducedFade(true);
        setTimeout(() => setReducedFade(false), TRANSITION_CONFIG.reducedMotionFadeMs);
      } else {
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [prefersReduced]);

  const waitForPathnameChange = useCallback(() => {
    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (!settled) {
          settled = true;
          resolve();
        }
      };
      pathnameResolvers.current.push(done);
      setTimeout(done, TRANSITION_CONFIG.pathnameTimeoutMs);
    });
  }, []);

  const navigateWithTransition = useCallback(
    async (href, clickPoint) => {
      if (isTransitioning || href === pathname) return;

      const currentIdx = TRANSITION_CONFIG.tabOrder.indexOf(pathname);
      const targetIdx = TRANSITION_CONFIG.tabOrder.indexOf(href);
      if (currentIdx !== -1 && targetIdx !== -1) {
        setDirection(targetIdx >= currentIdx ? 1 : -1);
      } else {
        setDirection(1);
      }

      if (prefersReduced) {
        setReducedFade(true);
        await new Promise((r) => setTimeout(r, TRANSITION_CONFIG.reducedMotionFadeMs));
        router.push(href);
        await waitForPathnameChange();
        window.scrollTo(0, 0);
        setReducedFade(false);
        return;
      }

      const x = clickPoint?.x ?? window.innerWidth / 2;
      const y = clickPoint?.y ?? 42;
      setOrigin({ x, y, unit: 'px' });

      // Phase 1: Cover (3 layers expand from click point)
      setPhase('covering');
      const totalCoverMs =
        TRANSITION_CONFIG.coverDurationMs + TRANSITION_CONFIG.layerDelayMs * 2;
      await new Promise((r) => setTimeout(r, totalCoverMs));

      // Phase 2: Route push while covered + wait for pathname + scroll to top
      setPhase('covered');
      router.push(href);
      await waitForPathnameChange();
      window.scrollTo(0, 0);

      // Phase 3: Reveal (layers shrink back to click point in reverse order)
      setPhase('revealing');
      const totalRevealMs =
        TRANSITION_CONFIG.revealDurationMs + TRANSITION_CONFIG.layerDelayMs * 2;
      await new Promise((r) => setTimeout(r, totalRevealMs));

      setPhase('idle');
    },
    [isTransitioning, pathname, prefersReduced, router, waitForPathnameChange]
  );

  const originStr = `${origin.x}${origin.unit} ${origin.y}${origin.unit}`;
  const isOverlayOpen = phase === 'covering' || phase === 'covered';

  return (
    <TransitionContext.Provider value={{ isTransitioning, direction, navigateWithTransition }}>
      {/* Hidden SVG Liquid Displacement / Goo Filter */}
      <svg aria-hidden="true" style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}>
        <defs>
          <filter id="liquid-edge-filter">
            <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="2" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="28" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Page Content Entrance Animation (1.06 -> 1, spring, staggered headings/cards) */}
      <motion.div
        key={pathname}
        className="transition-page-shell"
        initial={
          prefersReduced
            ? { opacity: 0 }
            : { opacity: 0, scale: TRANSITION_CONFIG.contentInitialScale }
        }
        animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
        transition={
          prefersReduced
            ? { duration: TRANSITION_CONFIG.reducedMotionFadeMs / 1000 }
            : TRANSITION_CONFIG.contentSpring
        }
      >
        {children}
      </motion.div>

      {/* Reduced-motion simple fade overlay */}
      <AnimatePresence>
        {reducedFade && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: TRANSITION_CONFIG.reducedMotionFadeMs / 1000 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9990,
              background: 'var(--background)',
              pointerEvents: 'none',
            }}
          />
        )}
      </AnimatePresence>

      {/* 3 Full-Screen Liquid Clip-Path Layers */}
      {phase !== 'idle' && !prefersReduced && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9990,
            pointerEvents: 'all',
            filter: 'url(#liquid-edge-filter)',
          }}
        >
          {LAYER_COLORS.map((bgVar, idx) => {
            const coverDelay = (idx * TRANSITION_CONFIG.layerDelayMs) / 1000;
            const revealDelay = ((2 - idx) * TRANSITION_CONFIG.layerDelayMs) / 1000;
            return (
              <motion.div
                key={bgVar}
                initial={{ clipPath: `circle(0% at ${originStr})` }}
                animate={{
                  clipPath: isOverlayOpen
                    ? `circle(155% at ${originStr})`
                    : `circle(0% at ${originStr})`,
                }}
                transition={{
                  duration: isOverlayOpen
                    ? TRANSITION_CONFIG.coverDurationMs / 1000
                    : TRANSITION_CONFIG.revealDurationMs / 1000,
                  delay: isOverlayOpen ? coverDelay : revealDelay,
                  ease: TRANSITION_CONFIG.ease,
                }}
                style={{
                  position: 'fixed',
                  inset: 0,
                  background: bgVar,
                  willChange: 'clip-path',
                }}
              />
            );
          })}
        </div>
      )}
    </TransitionContext.Provider>
  );
}
