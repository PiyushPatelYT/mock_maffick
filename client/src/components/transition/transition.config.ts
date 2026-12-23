export const TRANSITION_CONFIG = {
  panelCount: 8,
  panelDurationMs: 340,
  staggerMs: 32,
  easing: [0.76, 0, 0.24, 1] as const,
  pageEnterDurationMs: 800,
  pageEnterDelayMs: 120,
  pageEnterEase: [0.22, 1, 0.36, 1] as const,
  pathnameTimeoutMs: 2000,
  tabOrder: ['/', '/competition', '/events', '/timeline', '/contact'] as const,
  tabLabels: {
    '/': 'HOME',
    '/competition': 'COMPETITION',
    '/events': 'EVENTS',
    '/timeline': 'TIMELINE',
    '/contact': 'CONTACT US',
  } as Record<string, string>,
};
