export interface TimelineEvent {
  day: number;
  title: string;
  time: string;
  venue: string;
  category: string;
  description: string;
  image: string;
}

export interface TimelineDayMeta {
  day: number;
  label: string;
  name: string;
}

export const TIMELINE_DAYS: TimelineDayMeta[] = [
  { day: 1, label: 'DAY 01', name: 'The Gates Open' },
  { day: 2, label: 'DAY 02', name: 'Trial by Combat' },
  { day: 3, label: 'DAY 03', name: 'The Coronation' },
  { day: 4, label: 'DAY 04', name: 'The Aftermath' },
];

export const TIMELINE_EVENTS: TimelineEvent[] = [
  // Day 1 — 3 real events + 3 TBA slots
  {
    day: 1,
    title: 'Opening Ceremony & Banner March',
    time: '10:00 AM',
    venue: 'MANIT Main Audi',
    category: 'Ceremony',
    description:
      'All six great houses march beneath their banners to ignite the Maffick ’27 torch and proclaim the realm open.',
    image: '/timeline/day1-opening.jpg',
  },
  {
    day: 1,
    title: 'Street Play (Nukkad Natak)',
    time: '02:00 PM',
    venue: 'Central Courtyard',
    category: 'Dramatics',
    description:
      'Raw acoustic theatre tackling bold social themes in the open courtyard with dhol, chants, and ensemble formations.',
    image: '/timeline/day1-streetplay.jpg',
  },
  {
    day: 1,
    title: 'Open Mic Night',
    time: '06:30 PM',
    venue: 'Amphitheatre',
    category: 'Music & Verse',
    description:
      'An intimate twilight stage for acoustic singers, storytellers, and spoken-word poets under the Bhopal sky.',
    image: '/timeline/day1-openmic.jpg',
  },
  {
    day: 1,
    title: 'Details to be announced',
    time: 'TBA',
    venue: 'Details to be announced',
    category: 'Upcoming',
    description: 'Details to be announced.',
    image: '/timeline/tba-default.jpg',
  },
  {
    day: 1,
    title: 'Details to be announced',
    time: 'TBA',
    venue: 'Details to be announced',
    category: 'Upcoming',
    description: 'Details to be announced.',
    image: '/timeline/tba-default.jpg',
  },
  {
    day: 1,
    title: 'Details to be announced',
    time: 'TBA',
    venue: 'Details to be announced',
    category: 'Upcoming',
    description: 'Details to be announced.',
    image: '/timeline/tba-default.jpg',
  },

  // Day 2 — 6 TBA slots
  ...Array.from({ length: 6 }, () => ({
    day: 2,
    title: 'Details to be announced',
    time: 'TBA',
    venue: 'Details to be announced',
    category: 'Day 02',
    description: 'Details to be announced.',
    image: '/timeline/tba-default.jpg',
  })),

  // Day 3 — 6 TBA slots
  ...Array.from({ length: 6 }, () => ({
    day: 3,
    title: 'Details to be announced',
    time: 'TBA',
    venue: 'Details to be announced',
    category: 'Day 03',
    description: 'Details to be announced.',
    image: '/timeline/tba-default.jpg',
  })),

  // Day 4 — 6 TBA slots
  ...Array.from({ length: 6 }, () => ({
    day: 4,
    title: 'Details to be announced',
    time: 'TBA',
    venue: 'Details to be announced',
    category: 'Day 04',
    description: 'Details to be announced.',
    image: '/timeline/tba-default.jpg',
  })),
];
