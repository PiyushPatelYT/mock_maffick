export const FALLBACK_HOUSES = [
  { _id: 'h1', slug: 'house-targaryen', name: 'House Targaryen', archetype: 'Music & Pro-Shows', motto: 'Fire and Blood', description: 'Battle of bands, solo vocals, rap cyphers, and acoustic duels under the crimson sky.', accentColor: 'var(--primary)', bannerImage: '/uploads/house-card-targaryen.jpg' },
  { _id: 'h2', slug: 'house-stark', name: 'House Stark', archetype: 'Dance & Choreography', motto: 'Winter Is Coming', description: 'Street battles, classical fusion, and synchronized crew showdowns.', accentColor: 'var(--steel)', bannerImage: '/uploads/house-card-stark.jpg' },
  { _id: 'h3', slug: 'house-lannister', name: 'House Lannister', archetype: 'Dramatics & Theatre', motto: 'Hear Me Roar', description: 'Nukkad Natak street plays, stage drama, mono-acting, and improv trials.', accentColor: 'var(--gold)', bannerImage: '/uploads/house-card-lannister.jpg' },
  { _id: 'h4', slug: 'house-baratheon', name: 'House Baratheon', archetype: 'Esports & Arena', motto: 'Ours Is the Fury', description: 'Valorant, BGMI, FIFA, and high-voltage LAN battles across the MANIT realm.', accentColor: 'var(--ember)', bannerImage: '/uploads/house-card-baratheon.jpg' },
  { _id: 'h5', slug: 'house-greyjoy', name: 'House Greyjoy', archetype: 'Strategy & Fine Arts', motto: 'We Do Not Sow', description: 'Treasure hunts, mural painting, digital design, and tactical bidding wars.', accentColor: 'var(--steel)', bannerImage: '/uploads/house-card-greyjoy.jpg' },
  { _id: 'h6', slug: 'nights-watch', name: 'The Night’s Watch', archetype: 'Literary & Debate', motto: 'Sword in the Darkness', description: 'Parliamentary debate, slam poetry, creative writing, and Citadel quizzes.', accentColor: 'var(--gold)', bannerImage: '/uploads/house-card-watch.jpg' },
];

export const FALLBACK_EVENTS = [
  { _id: 'e1', house: 'h1', title: 'Symphony of Dragons (Battle of Bands)', category: 'Music', description: 'Original compositions and electrifying covers on the main amphitheatre stage.', venue: 'Throne Arena', day: 'Day Two', time: '07:00 PM', prizePool: '₹45,000', status: 'upcoming' },
  { _id: 'e2', house: 'h2', title: 'Footloose in Winterfell', category: 'Dance', description: 'High-voltage group choreography and 1v1 street dance knockouts.', venue: 'Main Stage', day: 'Day Two', time: '11:00 AM', prizePool: '₹35,000', status: 'upcoming' },
  { _id: 'e3', house: 'h3', title: 'Aarambh: Street Play', category: 'Dramatics', description: 'Raw acoustic theatre tackling bold social themes in the open courtyard.', venue: 'Central Courtyard', day: 'Day One', time: '02:00 PM', prizePool: '₹25,000', status: 'upcoming' },
  { _id: 'e4', house: 'h4', title: 'Valorant: Siege of Storm’s End', category: 'Esports', description: '5v5 tactical tournament culminating in a live LAN grand final.', venue: 'Storm Arena', day: 'Day Three', time: '12:00 PM', prizePool: '₹30,000', status: 'upcoming' },
  { _id: 'e5', house: 'h5', title: 'Iron Islands Treasure Hunt & Sigil Forge', category: 'Strategy', description: 'Cryptic campus-wide clue hunt and live mural artistry.', venue: 'MANIT Grounds', day: 'Day Two', time: '01:00 PM', prizePool: '₹22,000', status: 'upcoming' },
  { _id: 'e6', house: 'h6', title: 'The Maester’s Scroll (Open Mic & Debate)', category: 'Literary', description: 'Spoken word, slam poetry, and parliamentary debate for sharp tongues.', venue: 'Amphitheatre', day: 'Day One', time: '06:30 PM', prizePool: '₹18,000', status: 'upcoming' },
];

export const FALLBACK_DAYS = [
  {
    _id: 'd1',
    dayNumber: 1,
    label: 'Day 01',
    title: 'The Gates Open',
    subtitle: 'Opening ceremony, street plays & twilight verses',
    items: [
      { time: '10:00 AM', title: 'Opening Ceremony & Banner March', venue: 'MANIT Main Audi', houseTag: 'All 6 Houses' },
      { time: '02:00 PM', title: 'Street Play (Nukkad Natak)', venue: 'Central Courtyard', houseTag: 'House Lannister' },
      { time: '06:30 PM', title: 'Open Mic Night', venue: 'Amphitheatre', houseTag: 'The Night’s Watch' },
    ],
  },
  {
    _id: 'd2',
    dayNumber: 2,
    label: 'Day 02',
    title: 'Trial by Combat',
    subtitle: 'Dance battles, strategy quests & battle of bands',
    items: [
      { time: '11:00 AM', title: 'Dance Battles & Street Cypher', venue: 'Main Stage', houseTag: 'House Stark' },
      { time: '01:00 PM', title: 'Iron Islands Treasure Hunt', venue: 'MANIT Grounds', houseTag: 'House Greyjoy' },
      { time: '07:00 PM', title: 'Battle of Bands', venue: 'Throne Arena', houseTag: 'House Targaryen' },
    ],
  },
  {
    _id: 'd3',
    dayNumber: 3,
    label: 'Day 03',
    title: 'The Coronation',
    subtitle: 'Esports finals, fashion showcase & Pro-Night',
    items: [
      { time: '12:00 PM', title: 'Esports Grand Finals', venue: 'Storm Arena', houseTag: 'House Baratheon' },
      { time: '05:00 PM', title: 'Fashion & Crown Showcase', venue: 'Main Stage', houseTag: 'All 6 Houses' },
      { time: '08:00 PM', title: 'Pro-Night Headline Concert', venue: 'MANIT Main Ground', houseTag: 'Throne Room' },
    ],
  },
];
