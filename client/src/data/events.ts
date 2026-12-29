export interface FestEvent {
  title: string;
  category: string;
  day: string;
  time: string;
  venue: string;
  description: string;
  image: string;
}

const RAW_EVENTS: Array<{
  t: string;
  c: string;
  d?: string;
  tm?: string;
  v?: string;
  i: number;
}> = [
  { t: 'Opening Ceremony & Banner March', c: 'Ceremony', d: 'Day 01', tm: '10:00 AM', v: 'MANIT Main Audi', i: 0 },
  { t: 'Street Play (Nukkad Natak)', c: 'Drama', d: 'Day 01', tm: '02:00 PM', v: 'Central Courtyard', i: 1 },
  { t: 'Open Mic Night', c: 'Music', d: 'Day 01', tm: '06:30 PM', v: 'Amphitheatre', i: 2 },
  { t: 'Solo Dance', c: 'Dance', i: 5 },
  { t: 'Group Battle', c: 'Dance', i: 6 },
  { t: 'Street Face-off', c: 'Dance', i: 13 },
  { t: 'Solo Singing', c: 'Music', i: 7 },
  { t: 'Band War', c: 'Music', i: 14 },
  { t: 'Instrumental', c: 'Music', i: 8 },
  { t: 'Stage Play', c: 'Drama', i: 9 },
  { t: 'Mime', c: 'Drama', i: 15 },
  { t: 'Debate', c: 'Literary', i: 10 },
  { t: 'Poetry Slam', c: 'Literary', i: 16 },
  { t: 'Quiz', c: 'Literary', i: 4 },
  { t: 'Painting', c: 'Art', i: 11 },
  { t: 'Face Art', c: 'Art', i: 17 },
  { t: 'Photography', c: 'Art', i: 12 },
  { t: 'Valorant', c: 'Gaming', i: 3 },
  { t: 'BGMI', c: 'Gaming', i: 13 },
  { t: 'Chess', c: 'Gaming', i: 9 },
  { t: 'Ramp Walk', c: 'Fashion', i: 8 },
  { t: 'Football', c: 'Sports', i: 2 },
  { t: 'Coding Contest', c: 'Tech', i: 0 },
  { t: 'Robo Race', c: 'Tech', i: 14 },
  { t: 'Themed Costume', c: 'Fashion', i: 16 },
  { t: 'Volleyball', c: 'Sports', i: 10 },
  { t: 'Tug of War', c: 'Sports', i: 12 },
  { t: 'Hackathon', c: 'Tech', i: 6 },
  { t: 'Treasure Hunt', c: 'Gaming', i: 15 },
  { t: 'Open Jam', c: 'Music', i: 17 },
];

export const EVENTS_DATA: FestEvent[] = RAW_EVENTS.map((e) => {
  const day = e.d || 'Day to be announced';
  const time = e.tm || 'TBA';
  const venue = e.v || 'TBA';
  const tileIdx = String(e.i % 18).padStart(2, '0');
  return {
    title: e.t,
    category: e.c,
    day,
    time,
    venue,
    description:
      time === 'TBA'
        ? 'Schedule, rules and registration for this event will be announced soon.'
        : 'Open to all houses. More details will be announced soon.',
    image: `/events/tile-${tileIdx}.jpg`,
  };
});
