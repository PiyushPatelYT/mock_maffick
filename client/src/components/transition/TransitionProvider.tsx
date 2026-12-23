'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { TRANSITION_CONFIG } from './transition.config';

type TransitionPhase = 'idle' | 'covering' | 'covered' | 'revealing';

interface TransitionContextValue {
  isTransitioning: boolean;
  direction: 1 | -1;
  navigateWithTransition: (href: string) => void;
}

const TransitionContext = createContext<TransitionContextValue>({
  isTransitioning: false,
  direction: 1,
  navigateWithTransition: () => {},
});

export function useSliceTransition() {
  return useContext(TransitionContext);
}

const PANELS = Array.from({ length: TRANSITION_CONFIG.panelCount }, (_, i) => i);

export default function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();

  const [phase, setPhase] = useState<TransitionPhase>('idle');
  const [direction, setDirection] = useState<1 | -1>(1);
  const [targetLabel, setTargetLabel] = useState<string>('');
  const [showLabel, setShowLabel] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(false);

  const isTransitioning = phase !== 'idle';
  const pathnameResolvers = useRef<Array<() => void>>([]);
  const prevPathnameRef = useRef<string>(pathname);
  const internalNavRef = useRef<boolean>(false);

  const getTabIndex = (path: string) => {
    const idx = TRANSITION_CONFIG.tabOrder.indexOf(path as (typeof TRANSITION_CONFIG.tabOrder)[number]);
    return idx === -1 ? 0 : idx;
  };

  const focusHeading = useCallback(() => {
    requestAnimationFrame(() => {
      const h1 = document.querySelector('h1');
      if (h1 instanceof HTMLElement) {
        if (!h1.hasAttribute('tabindex')) {
          h1.setAttribute('tabindex', '-1');
        }
        h1.focus({ preventScroll: true });
      }
    });
  }, []);

  // Resolve waiting route transitions when pathname updates
  useEffect(() => {
    if (pathname !== prevPathnameRef.current) {
      const prev = prevPathnameRef.current;
      prevPathnameRef.current = pathname;

      // Browser back/forward navigation (not triggered by TransitionLink)
      if (!internalNavRef.current && !prefersReduced) {
        const dir: 1 | -1 = getTabIndex(pathname) >= getTabIndex(prev) ? 1 : -1;
        setDirection(dir);
        setHasNavigated(true);
        setTargetLabel(TRANSITION_CONFIG.tabLabels[pathname] || '');
        window.scrollTo(0, 0);
        setPhase('revealing');
        const totalRevealMs =
          TRANSITION_CONFIG.panelDurationMs +
          (TRANSITION_CONFIG.panelCount - 1) * TRANSITION_CONFIG.staggerMs;
        setTimeout(() => {
          setPhase('idle');
          focusHeading();
        }, totalRevealMs);
      } else {
        internalNavRef.current = false;
      }

      const resolvers = pathnameResolvers.current.splice(0);
      resolvers.forEach((resolve) => resolve());
    }
  }, [focusHeading, pathname, prefersReduced]);

  const waitForPathname = useCallback(() => {
    return new Promise<void>((resolve) => {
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
    async (href: string) => {
      if (isTransitioning || href === pathname) return;

      const currentIdx = getTabIndex(pathname);
      const targetIdx = getTabIndex(href);
      const dir: 1 | -1 = targetIdx >= currentIdx ? 1 : -1;
      setDirection(dir);
      setTargetLabel(TRANSITION_CONFIG.tabLabels[href] || '');

      if (prefersReduced) {
        internalNavRef.current = true;
        router.push(href);
        await waitForPathname();
        window.scrollTo(0, 0);
        focusHeading();
        return;
      }

      setHasNavigated(true);
      internalNavRef.current = true;

      // 1. COVER: 8 panels drop from -101% to 0
      setPhase('covering');
      setShowLabel(false);

      const coverTotalMs =
        TRANSITION_CONFIG.panelDurationMs +
        (TRANSITION_CONFIG.panelCount - 1) * TRANSITION_CONFIG.staggerMs;

      const labelTimer = setTimeout(() => {
        setShowLabel(true);
      }, Math.max(120, coverTotalMs - 220));

      await new Promise((r) => setTimeout(r, coverTotalMs));
      clearTimeout(labelTimer);
      setShowLabel(true);

      // 2. While fully covered: push route, wait for pathname (2s max), scroll to top
      setPhase('covered');
      router.push(href);
      await waitForPathname();
      window.scrollTo(0, 0);

      // 3. REVEAL: label fades out, panels exit 0 -> 101%
      setShowLabel(false);
      setPhase('revealing');

      const revealTotalMs =
        TRANSITION_CONFIG.panelDurationMs +
        (TRANSITION_CONFIG.panelCount - 1) * TRANSITION_CONFIG.staggerMs;

      await new Promise((r) => setTimeout(r, Math.max(revealTotalMs, TRANSITION_CONFIG.pageEnterDurationMs)));
      setPhase('idle');
      focusHeading();
    },
    [focusHeading, isTransitioning, pathname, prefersReduced, router, waitForPathname]
  );

  const isCoveringOrCovered = phase === 'covering' || phase === 'covered';

  return (
    <TransitionContext.Provider value={{ isTransitioning, direction, navigateWithTransition }}>
      {/* Page Content Container */}
      <motion.div
        key={pathname}
        className="slice-page-shell"
        initial={
          prefersReduced
            ? false
            : hasNavigated
              ? { x: direction * 70, scale: 1.04, opacity: 0 }
              : { opacity: 0, y: 12 }
        }
        animate={
          isCoveringOrCovered && !prefersReduced
            ? { scale: 0.95, opacity: 0.4, filter: 'blur(4px)', x: 0 }
            : { x: 0, scale: 1, opacity: 1, filter: 'blur(0px)', y: 0 }
        }
        transition={
          prefersReduced
            ? { duration: 0 }
            : isCoveringOrCovered
              ? {
                  duration: TRANSITION_CONFIG.panelDurationMs / 1000,
                  ease: TRANSITION_CONFIG.easing,
                }
              : {
                  duration: hasNavigated ? TRANSITION_CONFIG.pageEnterDurationMs / 1000 : 0.45,
                  delay:
                    phase === 'revealing'
                      ? TRANSITION_CONFIG.pageEnterDelayMs / 1000
                      : 0,
                  ease: TRANSITION_CONFIG.pageEnterEase,
                }
        }
        style={{ willChange: 'transform, opacity, filter' }}
      >
        {children}
      </motion.div>

      {/* Fixed 8-Panel Vertical Slice Overlay (z-index 50, pointer-events none) */}
      {phase !== 'idle' && !prefersReduced && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            pointerEvents: 'none',
            display: 'grid',
            gridTemplateColumns: `repeat(${TRANSITION_CONFIG.panelCount}, 1fr)`,
          }}
        >
          {PANELS.map((idx) => {
            const orderIdx = direction === 1 ? idx : TRANSITION_CONFIG.panelCount - 1 - idx;
            const delaySec = (orderIdx * TRANSITION_CONFIG.staggerMs) / 1000;
            const isOdd = idx % 2 === 0; // 1st, 3rd, 5th, 7th
            const bg = isOdd
              ? 'linear-gradient(180deg, var(--secondary), var(--primary))'
              : 'linear-gradient(180deg, var(--background), var(--secondary))';

            const targetY =
              phase === 'covering' || phase === 'covered' ? '0%' : '101%';
            const initialY = phase === 'covering' ? '-101%' : '0%';

            return (
              <motion.div
                key={idx}
                initial={{ y: initialY }}
                animate={{ y: targetY }}
                transition={{
                  duration: TRANSITION_CONFIG.panelDurationMs / 1000,
                  delay: delaySec,
                  ease: TRANSITION_CONFIG.easing,
                }}
                style={{
                  width: '100%',
                  height: '100%',
                  background: bg,
                  willChange: 'transform',
                }}
              />
            );
          })}

          {/* Centered Uppercase Page Name Label */}
          <motion.div
            initial={{ opacity: 0, x: -direction * 40 }}
            animate={{
              opacity: showLabel ? 1 : 0,
              x: showLabel ? 0 : -direction * 40,
            }}
            transition={{ duration: 0.24, ease: TRANSITION_CONFIG.easing }}
            style={{
              position: 'fixed',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              zIndex: 51,
              pointerEvents: 'none',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-got)',
                fontSize: 'clamp(2.2rem, 6vw, 5rem)',
                fontWeight: 800,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--text-white)',
                textShadow: '0 8px 32px rgba(0, 0, 0, 0.75)',
              }}
            >
              {targetLabel}
            </span>
          </motion.div>
        </div>
      )}
    </TransitionContext.Provider>
  );
}
