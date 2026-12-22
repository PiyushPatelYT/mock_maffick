import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbFile = path.resolve(__dirname, '../../local-db.json');

const INITIAL_DATA = {
  sections: [
    {
      key: 'hero',
      eyebrow: 'ANNUAL CULTURAL FEST · MANIT BHOPAL',
      title: 'MAFFICK',
      subtitle: 'The realm awakes here — Bhopal beneath fire and shadow.',
      body: 'Where six great houses gather beneath dark skies, banners rise, and legends are forged in music, dance, drama, art, and battle.',
      ctaText: 'Enter The Realm',
      ctaLink: '#competition',
      imageUrl: '/uploads/dragon-battle-bg.jpg',
      badgeText: 'REGISTRATIONS OPEN',
      metadata: {
        yearText: '’27',
        crestUrl: '/uploads/ref-image-0.png',
        dates: '12 – 14 FEB 2027',
        venue: 'MANIT BHOPAL CAMPUS',
        handle: '@maffickmanit',
        targetDate: '2027-02-12T10:00:00+05:30',
      },
      order: 1,
    },
    {
      key: 'realm',
      eyebrow: 'INTRODUCTION · THE REALM',
      title: 'Welcome to Maffick ’27',
      subtitle: 'Six Houses. Three Nights. One Iron Throne.',
      body: 'For three days and nights, the MANIT Bhopal campus transforms into a warring kingdom of art and spectacle. Swear allegiance to one of the six great houses, step into the arena, and claim glory.',
      ctaText: 'Explore 6 Houses',
      ctaLink: '#competition',
      imageUrl: '/uploads/dragon-battle-bg.jpg',
      badgeText: 'EST. MANIT BHOPAL',
      metadata: { stats: [{ label: 'Great Houses', value: '6' }, { label: 'Competitions', value: '40+' }, { label: 'Footfall', value: '25K+' }] },
      order: 2,
    },
    {
      key: 'legends',
      eyebrow: 'ARCHETYPES OF THE ARENA',
      title: 'Legends of Maffick',
      subtitle: 'Who will you be when the gates open?',
      body: 'Every contender enters the arena with a calling.',
      metadata: {
        cards: [
          { title: 'The Iron Knight', subtitle: 'Steel & Strategy', description: 'For gamers, tacticians, and athletes who never yield when the horn sounds.', sigil: 'shield' },
          { title: 'The Ember Queen', subtitle: 'Voice & Flame', description: 'For those who command the stage in music, drama, and spoken word.', sigil: 'flame' },
          { title: 'The Dragon Rider', subtitle: 'Vision & Craft', description: 'For creators, designers, and performers who soar above the realm.', sigil: 'crown' },
        ],
      },
      order: 3,
    },
    {
      key: 'houses_intro',
      eyebrow: 'COMPETITION · THE SIX GREAT HOUSES',
      title: 'Choose Your House',
      subtitle: 'Six banners. Six disciplines of war and art.',
      body: 'Tap any house banner to inspect its competitions, rules, and prize pool.',
      badgeText: 'SIX BANNERS OF THE REALM',
      order: 4,
    },
    {
      key: 'sponsors',
      eyebrow: 'ROYAL PATRONS',
      title: 'Sponsors & Allies',
      subtitle: 'The guilds and houses powering Maffick ’27.',
      body: 'Partnering with Central India’s premier cultural showcase at MANIT Bhopal.',
      metadata: {
        items: [
          { name: 'Valyrian Steel Tech', tier: 'Title Sponsor' },
          { name: 'Citadel Cloud', tier: 'Co-Powered By' },
          { name: 'Dragonstone Audio', tier: 'Sound Partner' },
          { name: 'Highgarden Crafts', tier: 'Lifestyle Partner' },
          { name: 'Storm’s End Energy', tier: 'Beverage Partner' },
          { name: 'Iron Bank Digital', tier: 'Payments Partner' },
        ],
      },
      order: 5,
    },
    {
      key: 'campaign_intro',
      eyebrow: 'TIMELINE MINIATURE',
      title: 'The 3-Day Campaign',
      subtitle: 'A quick glimpse of the battles and Pro-Nights across three days.',
      order: 6,
    },
    {
      key: 'pledge',
      eyebrow: 'CONTACT US · PLEDGE YOUR SWORD',
      title: 'Join Maffick ’27',
      subtitle: 'Register your interest or reach the Citadel.',
      body: 'Send your raven to receive early-bird pass alerts, event rulebooks, and Pro-Night dispatches.',
      ctaText: 'Register Allegiance',
      badgeText: 'OPEN FOR DELEGATES',
      order: 7,
    },
    {
      key: 'footer',
      title: 'Maffick ’27, MANIT Bhopal',
      subtitle: 'Annual Cultural Fest of Maulana Azad National Institute of Technology',
      body: 'Forged in Midnight Blue, Crimson & Royal Purple.',
      metadata: { email: 'maffick@manit.ac.in', location: 'MANIT Campus, Link Road No. 3, Bhopal' },
      order: 8,
    },
  ],
  houses: [
    { _id: 'h1', slug: 'house-targaryen', name: 'House Targaryen', archetype: 'Music & Pro-Shows', motto: 'Fire and Blood', description: 'Battle of bands, solo vocals, rap cyphers, and acoustic duels under the crimson sky.', sigilName: 'flame', accentColor: '#DC2626', bannerImage: '/uploads/house-card-targaryen.jpg', order: 1, isActive: true },
    { _id: 'h2', slug: 'house-stark', name: 'House Stark', archetype: 'Dance & Choreography', motto: 'Winter Is Coming', description: 'Street battles, classical fusion, and synchronized crew showdowns.', sigilName: 'swords', accentColor: '#2563EB', bannerImage: '/uploads/house-card-stark.jpg', order: 2, isActive: true },
    { _id: 'h3', slug: 'house-lannister', name: 'House Lannister', archetype: 'Dramatics & Theatre', motto: 'Hear Me Roar', description: 'Nukkad Natak street plays, stage drama, mono-acting, and improv trials.', sigilName: 'crown', accentColor: '#EF4444', bannerImage: '/uploads/house-card-lannister.jpg', order: 3, isActive: true },
    { _id: 'h4', slug: 'house-baratheon', name: 'House Baratheon', archetype: 'Esports & Arena', motto: 'Ours Is the Fury', description: 'Valorant, BGMI, FIFA, and high-voltage LAN battles across the MANIT realm.', sigilName: 'shield', accentColor: '#9333EA', bannerImage: '/uploads/house-card-baratheon.jpg', order: 4, isActive: true },
    { _id: 'h5', slug: 'house-greyjoy', name: 'House Greyjoy', archetype: 'Strategy & Fine Arts', motto: 'We Do Not Sow', description: 'Treasure hunts, mural painting, digital design, and tactical bidding wars.', sigilName: 'feather', accentColor: '#1D4ED8', bannerImage: '/uploads/house-card-greyjoy.jpg', order: 5, isActive: true },
    { _id: 'h6', slug: 'nights-watch', name: 'The Night’s Watch', archetype: 'Literary & Debate', motto: 'Sword in the Darkness', description: 'Parliamentary debate, slam poetry, creative writing, and Citadel quizzes.', sigilName: 'scroll', accentColor: '#C084FC', bannerImage: '/uploads/house-card-watch.jpg', order: 6, isActive: true },
  ],
  events: [
    { _id: 'e1', house: 'h1', title: 'Symphony of Dragons (Battle of Bands)', slug: 'symphony-of-dragons', category: 'Music', description: 'Original compositions and electrifying covers on the main amphitheatre stage.', venue: 'Throne Arena', day: 'Day Two', time: '07:00 PM', prizePool: '₹45,000', status: 'upcoming', isFeatured: true },
    { _id: 'e2', house: 'h2', title: 'Footloose in Winterfell', slug: 'footloose-in-winterfell', category: 'Dance', description: 'High-voltage group choreography and 1v1 street dance knockouts.', venue: 'Main Stage', day: 'Day Two', time: '11:00 AM', prizePool: '₹35,000', status: 'upcoming', isFeatured: true },
    { _id: 'e3', house: 'h3', title: 'Aarambh: Street Play', slug: 'aarambh-street-play', category: 'Dramatics', description: 'Raw acoustic theatre tackling bold social themes in the open courtyard.', venue: 'Central Courtyard', day: 'Day One', time: '02:00 PM', prizePool: '₹25,000', status: 'upcoming', isFeatured: false },
    { _id: 'e4', house: 'h4', title: 'Valorant: Siege of Storm’s End', slug: 'valorant-siege', category: 'Esports', description: '5v5 tactical tournament culminating in a live LAN grand final.', venue: 'Storm Arena', day: 'Day Three', time: '12:00 PM', prizePool: '₹30,000', status: 'upcoming', isFeatured: true },
    { _id: 'e5', house: 'h5', title: 'Iron Islands Treasure Hunt & Sigil Forge', slug: 'iron-islands-hunt', category: 'Strategy', description: 'Cryptic campus-wide clue hunt and live mural artistry.', venue: 'MANIT Grounds', day: 'Day Two', time: '01:00 PM', prizePool: '₹22,000', status: 'upcoming', isFeatured: false },
    { _id: 'e6', house: 'h6', title: 'The Maester’s Scroll (Open Mic & Debate)', slug: 'maesters-scroll', category: 'Literary', description: 'Spoken word, slam poetry, and parliamentary debate for sharp tongues.', venue: 'Amphitheatre', day: 'Day One', time: '06:30 PM', prizePool: '₹18,000', status: 'upcoming', isFeatured: false },
  ],
  campaignDays: [
    {
      _id: 'd1',
      dayNumber: 1,
      label: 'Day 01',
      title: 'The Gates Open',
      subtitle: 'Opening ceremony, street plays & twilight verses',
      items: [
        { time: '10:00 AM', title: 'Opening Ceremony & Banner March', venue: 'MANIT Main Audi', houseTag: 'All 6 Houses', status: 'scheduled' },
        { time: '02:00 PM', title: 'Street Play (Nukkad Natak)', venue: 'Central Courtyard', houseTag: 'House Lannister', status: 'scheduled' },
        { time: '06:30 PM', title: 'Open Mic Night', venue: 'Amphitheatre', houseTag: 'The Night’s Watch', status: 'scheduled' },
      ],
    },
    {
      _id: 'd2',
      dayNumber: 2,
      label: 'Day 02',
      title: 'Trial by Combat',
      subtitle: 'Dance battles, strategy quests & battle of bands',
      items: [
        { time: '11:00 AM', title: 'Dance Battles & Street Cypher', venue: 'Main Stage', houseTag: 'House Stark', status: 'scheduled' },
        { time: '01:00 PM', title: 'Iron Islands Treasure Hunt', venue: 'MANIT Grounds', houseTag: 'House Greyjoy', status: 'scheduled' },
        { time: '07:00 PM', title: 'Battle of Bands', venue: 'Throne Arena', houseTag: 'House Targaryen', status: 'scheduled' },
      ],
    },
    {
      _id: 'd3',
      dayNumber: 3,
      label: 'Day 03',
      title: 'The Coronation',
      subtitle: 'Esports finals, fashion showcase & Pro-Night',
      items: [
        { time: '12:00 PM', title: 'Esports Grand Finals', venue: 'Storm Arena', houseTag: 'House Baratheon', status: 'scheduled' },
        { time: '05:00 PM', title: 'Fashion & Crown Showcase', venue: 'Main Stage', houseTag: 'All 6 Houses', status: 'scheduled' },
        { time: '08:00 PM', title: 'Pro-Night Headline Concert', venue: 'MANIT Main Ground', houseTag: 'Throne Room', status: 'scheduled' },
      ],
    },
  ],
  announcements: [
    { _id: 'a1', title: 'Maffick ’27 Registrations Open', message: 'Swear allegiance to one of the 6 Great Houses and claim your Royal Pass.', type: 'update', isPinned: true, isActive: true, createdAt: new Date().toISOString() },
  ],
  registrations: [],
};

export function readLocalDb() {
  if (!fs.existsSync(dbFile)) {
    fs.writeFileSync(dbFile, JSON.stringify(INITIAL_DATA, null, 2), 'utf8');
    return structuredClone(INITIAL_DATA);
  }
  return JSON.parse(fs.readFileSync(dbFile, 'utf8'));
}

export function writeLocalDb(data) {
  fs.writeFileSync(dbFile, JSON.stringify(data, null, 2), 'utf8');
}

export async function verifyFallbackAdmin(email, password) {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@maffick.manit.ac.in').toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || 'WinterIsComing@26';
  if (email.toLowerCase().trim() === adminEmail && password === adminPass) {
    return { _id: 'local-admin', email: adminEmail, name: 'Hand of the King', role: 'admin' };
  }
  return null;
}
