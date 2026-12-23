export const TRANSITION_CONFIG = {
  tabOrder: ['/', '/competition', '/events', '/timeline', '/contact'],
  coverDurationMs: 550,
  layerDelayMs: 90,
  revealDurationMs: 600,
  pathnameTimeoutMs: 2000,
  reducedMotionFadeMs: 180,
  ease: [0.76, 0, 0.24, 1],
  contentSpring: {
    type: 'spring',
    stiffness: 220,
    damping: 26,
    mass: 0.9,
  },
  contentInitialScale: 1.06,
  staggerOffsetPx: 30,
  navBlobSpring: {
    type: 'spring',
    stiffness: 340,
    damping: 20,
    mass: 0.85,
  },
};
