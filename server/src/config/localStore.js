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
      eyebrow: 'MANIT BHOPAL PRESENTS',
      title: 'MAFFICK ’26',
      subtitle: 'When the Dragon Roars, Only Legends Stand',
      body: 'Where eight rival houses gather beneath fire and steel, banners rise, and champions are forged in music, dance, drama, art, words, and battle.',
      ctaText: 'Pledge Your Sword',
      ctaLink: '#pledge',
      imageUrl: '/uploads/dragon-battle-bg.jpg',
      badgeText: 'CENTRAL INDIA’S GRAND CULTURAL FEST',
      metadata: { crestUrl: '/uploads/ref-image-0.png', dates: 'Spring 2026 • 3 Days of Glory' },
      order: 1,
    },
    {
      key: 'realm',
      eyebrow: 'CHAPTER I • THE LORE',
      title: 'The Realm',
      subtitle: 'A Kingdom Awakes',
      body: 'For three days and nights, the MANIT Bhopal campus becomes a living realm. Claim your house banner, step into the arena, and fight for eternal glory across eight great houses.',
      ctaText: 'Explore 8 Houses',
      ctaLink: '#houses',
      imageUrl: '/uploads/dragon-battle-bg.jpg',
      badgeText: 'EST. MANIT BHOPAL',
      metadata: { stats: [{ label: 'Great Houses', value: '8' }, { label: 'Trials & Events', value: '45+' }, { label: 'Footfall', value: '25K+' }] },
      order: 2,
    },
    {
      key: 'legends',
      eyebrow: 'CHAPTER II • ARCHETYPES',
      title: 'Legends of Maffick',
      subtitle: 'Who will you be when the gates open?',
      body: 'Every contender enters the arena with a calling. Choose the legend that burns brightest in your blood.',
      badgeText: 'THREE PATHS TO GLORY',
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
      eyebrow: 'CHAPTER III • THE EIGHT GREAT HOUSES',
      title: 'Choose Your House',
      subtitle: 'Eight banners. Eight disciplines of war and art.',
      body: 'Tap any house banner to inspect its trials, rules, and prize gold.',
      badgeText: 'EIGHT BANNERS OF THE REALM',
      metadata: { panoramaImage: '/uploads/eight-houses-banner.jpg' },
      order: 4,
    },
    {
      key: 'pronight',
      eyebrow: 'CHAPTER IV • THE THRONE ROOM',
      title: 'Pro-Night',
      subtitle: 'The throne room opens for the biggest night of the fest.',
      body: 'The headline artist will be revealed soon. Prepare for an unforgettable night under the stars of Bhopal.',
      ctaText: 'Claim Royal Pass',
      ctaLink: '#royal-pass',
      imageUrl: '/uploads/dragon-battle-bg.jpg',
      badgeText: 'REVEAL PENDING',
      metadata: { revealed: false, artistName: 'To Be Revealed', stage: 'MANIT Main Ground' },
      order: 5,
    },
    {
      key: 'royal_pass',
      eyebrow: 'CHAPTER V • DELEGATE SEAL',
      title: 'The Royal Pass',
      subtitle: 'Your delegate card to the kingdom.',
      body: 'All-access entry to flagship arenas, Pro-Night, and all eight house trials. Pricing to be announced.',
      ctaText: 'Reserve Your Pass',
      ctaLink: '#pledge',
      badgeText: 'PRICING TBA',
      metadata: { cardTitle: 'Maffick ’26', holderPlaceholder: 'Your Name Here', footerLabel: 'Delegate Card • MANIT Bhopal', price: 'TBA' },
      order: 6,
    },
    {
      key: 'campaign_intro',
      eyebrow: 'CHAPTER VI • THE THREE-DAY WAR',
      title: 'The Campaign',
      subtitle: 'Sample plan until the final schedule is out.',
      body: 'From the opening horn to the final coronation on the Iron Throne.',
      badgeText: '3-DAY CHRONICLE',
      order: 7,
    },
    {
      key: 'pledge',
      eyebrow: 'CHAPTER VII • CALL TO ARMS',
      title: 'Pledge Your Sword',
      subtitle: 'Register your interest.',
      body: 'Send your raven to the Citadel to receive early-bird pass alerts, event rulebooks, and Pro-Night dispatches.',
      ctaText: 'Register Allegiance',
      badgeText: 'OPEN FOR DELEGATES',
      order: 8,
    },
    {
      key: 'footer',
      title: 'Maffick ’26, MANIT Bhopal',
      subtitle: 'The Annual Cultural Fest of Maulana Azad National Institute of Technology',
      body: 'Sponsors and contact details coming soon. Forged in Obsidian & Gold.',
      metadata: { email: 'maffick@manit.ac.in', location: 'MANIT Campus, Link Road No. 3, Bhopal' },
      order: 9,
    },
  ],
  houses: [
    { _id: 'h1', slug: 'house-fiery-heart', name: 'House of the Fiery Heart', archetype: 'Film & Photography', motto: 'The Night Is Dark and Full of Terrors', description: 'Cinematography, short films, photo stories, and visual storytelling from the shadows.', sigilName: 'flame', accentColor: '#C93838', bannerImage: '/uploads/house-banner-1.jpg', order: 1, isActive: true },
    { _id: 'h2', slug: 'house-baratheon', name: 'House Baratheon', archetype: 'Esports & Arena', motto: 'Ours Is the Fury', description: 'Valorant, BGMI, FIFA, and high-voltage LAN battles across the MANIT realm.', sigilName: 'shield', accentColor: '#D4A024', bannerImage: '/uploads/house-banner-2.jpg', order: 2, isActive: true },
    { _id: 'h3', slug: 'nights-watch', name: 'The Night’s Watch', archetype: 'Literary & Debate', motto: 'I Am the Sword in the Darkness', description: 'Parliamentary debate, slam poetry, creative writing, and Citadel quizzes.', sigilName: 'scroll', accentColor: '#8E99A8', bannerImage: '/uploads/house-banner-3.jpg', order: 3, isActive: true },
    { _id: 'h4', slug: 'house-lannister', name: 'House Lannister', archetype: 'Dramatics & Theatre', motto: 'Hear Me Roar', description: 'Nukkad Natak street plays, stage drama, mono-acting, and improv trials.', sigilName: 'crown', accentColor: '#C9A227', bannerImage: '/uploads/house-banner-4.jpg', order: 4, isActive: true },
    { _id: 'h5', slug: 'house-stark', name: 'House Stark', archetype: 'Dance & Choreography', motto: 'Winter Is Coming', description: 'Street battles, classical fusion, and synchronized crew showdowns.', sigilName: 'swords', accentColor: '#9DB4C0', bannerImage: '/uploads/house-banner-5.jpg', order: 5, isActive: true },
    { _id: 'h6', slug: 'house-greyjoy', name: 'House Greyjoy', archetype: 'Strategy & Quests', motto: 'We Do Not Sow', description: 'Campus-wide treasure hunts, mystery rooms, and tactical bidding wars.', sigilName: 'shield', accentColor: '#BFA145', bannerImage: '/uploads/house-banner-6.jpg', order: 6, isActive: true },
    { _id: 'h7', slug: 'house-targaryen', name: 'House Targaryen', archetype: 'Music & Vocals', motto: 'Fire and Blood', description: 'Battle of bands, solo vocals, rap cyphers, and acoustic duels under the crimson sky.', sigilName: 'flame', accentColor: '#B82929', bannerImage: '/uploads/house-banner-7.jpg', order: 7, isActive: true },
    { _id: 'h8', slug: 'house-old-gods', name: 'House of the Old Gods', archetype: 'Fine Arts & Design', motto: 'By the Old Gods and the New', description: 'Live sketching, mural painting, digital art, and fashion craftsmanship.', sigilName: 'feather', accentColor: '#D64545', bannerImage: '/uploads/house-banner-8.jpg', order: 8, isActive: true },
  ],
  events: [
    { _id: 'e1', house: 'h7', title: 'Symphony of Dragons (Battle of Bands)', slug: 'symphony-of-dragons', category: 'Music', description: 'Original compositions and electrifying covers on the main amphitheatre stage.', venue: 'Throne Arena', day: 'Day Two', time: '07:00 PM', prizePool: '₹45,000', status: 'upcoming', isFeatured: true },
    { _id: 'e2', house: 'h5', title: 'Footloose in Winterfell', slug: 'footloose-in-winterfell', category: 'Dance', description: 'High-voltage group choreography and 1v1 street dance knockouts.', venue: 'Main Stage', day: 'Day Two', time: '11:00 AM', prizePool: '₹35,000', status: 'upcoming', isFeatured: true },
    { _id: 'e3', house: 'h4', title: 'Aarambh: Street Play', slug: 'aarambh-street-play', category: 'Dramatics', description: 'Raw acoustic theatre tackling bold social themes in the open courtyard.', venue: 'Central Courtyard', day: 'Day One', time: '02:00 PM', prizePool: '₹25,000', status: 'upcoming', isFeatured: false },
    { _id: 'e4', house: 'h8', title: 'Weirwood Canvas & Sigil Forge', slug: 'sigil-forge', category: 'Fine Arts', description: 'Design an original house crest and canvas mural within 3 hours.', venue: 'Citadel Gallery', day: 'Day Two', time: '03:00 PM', prizePool: '₹18,000', status: 'upcoming', isFeatured: false },
    { _id: 'e5', house: 'h3', title: 'The Maester’s Scroll (Open Mic & Debate)', slug: 'maesters-scroll', category: 'Literary', description: 'Spoken word, slam poetry, and parliamentary debate for sharp tongues.', venue: 'Amphitheatre', day: 'Day One', time: '06:30 PM', prizePool: '₹18,000', status: 'upcoming', isFeatured: false },
    { _id: 'e6', house: 'h2', title: 'Valorant: Siege of Storm’s End', slug: 'valorant-siege', category: 'Esports', description: '5v5 tactical tournament culminating in a live LAN grand final.', venue: 'Storm Arena', day: 'Day Three', time: '12:00 PM', prizePool: '₹30,000', status: 'upcoming', isFeatured: true },
    { _id: 'e7', house: 'h1', title: 'Shadow & Flame (Short Film Fest)', slug: 'shadow-and-flame', category: 'Film', description: '48-hour filmmaking and photography challenge across MANIT.', venue: 'Media Hall', day: 'Day One', time: '04:00 PM', prizePool: '₹20,000', status: 'upcoming', isFeatured: false },
    { _id: 'e8', house: 'h6', title: 'Iron Islands Treasure Hunt', slug: 'iron-islands-hunt', category: 'Strategy', description: 'Cryptic campus-wide clue hunt testing wit, speed, and teamwork.', venue: 'MANIT Grounds', day: 'Day Two', time: '01:00 PM', prizePool: '₹22,000', status: 'upcoming', isFeatured: false },
  ],
  campaignDays: [
    {
      _id: 'd1',
      dayNumber: 1,
      label: 'Day One',
      title: 'The Gates Open',
      subtitle: 'Summons, street plays & twilight verses',
      items: [
        { time: '10:00 AM', title: 'Opening Ceremony & Banner March', venue: 'MANIT Main Audi', houseTag: 'All 8 Houses', status: 'scheduled' },
        { time: '02:00 PM', title: 'Street Play (Nukkad Natak)', venue: 'Central Courtyard', houseTag: 'House Lannister', status: 'scheduled' },
        { time: '06:30 PM', title: 'Open Mic Night', venue: 'Amphitheatre', houseTag: 'The Night’s Watch', status: 'scheduled' },
      ],
    },
    {
      _id: 'd2',
      dayNumber: 2,
      label: 'Day Two',
      title: 'Trial by Combat',
      subtitle: 'Dance battles, artistry & battle of bands',
      items: [
        { time: '11:00 AM', title: 'Dance Battles & Street Cypher', venue: 'Main Stage', houseTag: 'House Stark', status: 'scheduled' },
        { time: '03:00 PM', title: 'Art & Craft Exhibition', venue: 'Citadel Gallery', houseTag: 'House of the Old Gods', status: 'scheduled' },
        { time: '07:00 PM', title: 'Battle of Bands', venue: 'Throne Arena', houseTag: 'House Targaryen', status: 'scheduled' },
      ],
    },
    {
      _id: 'd3',
      dayNumber: 3,
      label: 'Day Three',
      title: 'The Coronation',
      subtitle: 'Grand finals & Pro-Night in the Throne Room',
      items: [
        { time: '12:00 PM', title: 'Esports Grand Finals', venue: 'Storm Arena', houseTag: 'House Baratheon', status: 'scheduled' },
        { time: '05:00 PM', title: 'Fashion & Crown Showcase', venue: 'Main Stage', houseTag: 'All 8 Houses', status: 'scheduled' },
        { time: '08:00 PM', title: 'Pro-Night Headline Concert', venue: 'MANIT Main Ground', houseTag: 'The Throne Room', status: 'scheduled' },
      ],
    },
  ],
  announcements: [
    { _id: 'a1', title: 'Gates of Maffick ’26 Opening Soon', message: 'Delegate pre-registrations are now open across all 8 Houses. Pledge your sword for early pass access.', type: 'update', isPinned: true, isActive: true, createdAt: new Date().toISOString() },
    { _id: 'a2', title: 'Pro-Night Headliner Reveal', message: 'The Raven from the North arrives soon — watch this space for the official artist announcement.', type: 'reveal', isPinned: false, isActive: true, createdAt: new Date().toISOString() },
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
