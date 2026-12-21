import bcrypt from 'bcryptjs';
import SiteSection from '../models/SiteSection.js';
import House from '../models/House.js';
import Event from '../models/Event.js';
import CampaignDay from '../models/CampaignDay.js';
import Announcement from '../models/Announcement.js';
import AdminUser from '../models/AdminUser.js';

const DEFAULT_SECTIONS = [
  {
    key: 'hero',
    eyebrow: 'MANIT BHOPAL PRESENTS',
    title: 'MAFFICK ’26',
    subtitle: 'Winter Has Arrived at the Citadel of Engineering',
    body: 'Where rival houses gather, banners rise, and legends are forged in fire, music, art, and steel.',
    ctaText: 'Pledge Your Sword',
    ctaLink: '#pledge',
    imageUrl: '/uploads/ref-image-1.jpg',
    badgeText: 'CENTRAL INDIA’S GRAND CULTURAL FEST',
    metadata: { crestUrl: '/uploads/ref-image-0.png', dates: 'Spring 2026 • 3 Days of Glory' },
    order: 1,
  },
  {
    key: 'realm',
    eyebrow: 'CHAPTER I • THE LORE',
    title: 'The Realm',
    subtitle: 'A Kingdom Awakes',
    body: 'For a few days, the campus becomes a kingdom. Pick your house, take the stage, and fight for glory in music, dance, drama, art, words, and battle.',
    ctaText: 'Explore Houses',
    ctaLink: '#houses',
    imageUrl: '/uploads/ref-image-1.jpg',
    badgeText: 'EST. MANIT BHOPAL',
    metadata: { stats: [{ label: 'Houses', value: '6' }, { label: 'Events', value: '40+' }, { label: 'Footfall', value: '25K+' }] },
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
        {
          title: 'The Iron Knight',
          subtitle: 'Steel & Strategy',
          description: 'For gamers and athletes who never yield when the horn sounds.',
          sigil: 'shield',
        },
        {
          title: 'The Ember Queen',
          subtitle: 'Voice & Flame',
          description: 'For those who command the stage in music, drama, and poetry.',
          sigil: 'flame',
        },
        {
          title: 'The Dragon Rider',
          subtitle: 'Vision & Craft',
          description: 'For creators, designers, and performers who soar above the realm.',
          sigil: 'crown',
        },
      ],
    },
    order: 3,
  },
  {
    key: 'houses_intro',
    eyebrow: 'CHAPTER III • THE GREAT HOUSES',
    title: 'Choose Your House',
    subtitle: 'Each house rules one kind of contest.',
    body: 'Tap a banner to inspect its trials, rules, and glory.',
    badgeText: 'ALLEGIANCE & HONOR',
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
    imageUrl: '/uploads/ref-image-1.jpg',
    badgeText: 'REVEAL PENDING',
    metadata: { revealed: false, artistName: 'To Be Revealed', stage: 'MANIT Main Ground' },
    order: 5,
  },
  {
    key: 'royal_pass',
    eyebrow: 'CHAPTER V • DELEGATE SEAL',
    title: 'The Royal Pass',
    subtitle: 'Your delegate card to the kingdom.',
    body: 'All-access entry to flagship arenas, Pro-Night, and house trials. Pricing to be announced.',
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
];

const DEFAULT_HOUSES = [
  {
    slug: 'house-targaryen-music',
    name: 'House of Song & Fire',
    archetype: 'Music & Vocals',
    motto: 'Fire and Rhythm',
    description: 'Battle of bands, solo vocals, rap cyphers, and acoustic duels under the crimson sky.',
    sigilName: 'flame',
    accentColor: '#A82424',
    order: 1,
  },
  {
    slug: 'house-stark-dance',
    name: 'House of the North',
    archetype: 'Dance & Choreography',
    motto: 'The Stage Remembers',
    description: 'Street battles, classical fusion, and synchronized crew showdowns.',
    sigilName: 'swords',
    accentColor: '#7C98AB',
    order: 2,
  },
  {
    slug: 'house-lannister-drama',
    name: 'House of the Lion',
    archetype: 'Dramatics & Nukkad',
    motto: 'Hear Us Roar',
    description: 'Street plays, stage drama, mono-acting, and improv trials.',
    sigilName: 'crown',
    accentColor: '#C9A227',
    order: 3,
  },
  {
    slug: 'house-tyrell-fine-arts',
    name: 'House of Highgarden',
    archetype: 'Fine Arts & Design',
    motto: 'Crafted in Gold',
    description: 'Live sketching, face painting, digital art, and installation quests.',
    sigilName: 'feather',
    accentColor: '#4E8C5E',
    order: 4,
  },
  {
    slug: 'house-citadel-literary',
    name: 'Order of the Citadel',
    archetype: 'Literary & Debate',
    motto: 'Words Are Weapons',
    description: 'Parliamentary debate, open mic poetry, creative writing, and quizzes.',
    sigilName: 'scroll',
    accentColor: '#8B7355',
    order: 5,
  },
  {
    slug: 'house-baratheon-esports',
    name: 'House of Storm’s End',
    archetype: 'Esports & Arena',
    motto: 'Ours Is the Fury',
    description: 'Valorant, BGMI, FIFA, and treasure hunts across the MANIT realm.',
    sigilName: 'shield',
    accentColor: '#D48A29',
    order: 6,
  },
];

const DEFAULT_DAYS = [
  {
    dayNumber: 1,
    label: 'Day One',
    title: 'The Gates Open',
    subtitle: 'Summons, street plays & twilight verses',
    items: [
      { time: '10:00 AM', title: 'Opening Ceremony & Banner March', venue: 'MANIT Main Audi', houseTag: 'All Houses', status: 'scheduled' },
      { time: '02:00 PM', title: 'Street Play (Nukkad Natak)', venue: 'Central Courtyard', houseTag: 'House of the Lion', status: 'scheduled' },
      { time: '06:30 PM', title: 'Open Mic Night', venue: 'Amphitheatre', houseTag: 'Order of the Citadel', status: 'scheduled' },
    ],
  },
  {
    dayNumber: 2,
    label: 'Day Two',
    title: 'Trial by Combat',
    subtitle: 'Dance battles, artistry & battle of bands',
    items: [
      { time: '11:00 AM', title: 'Dance Battles & Street Cypher', venue: 'Main Stage', houseTag: 'House of the North', status: 'scheduled' },
      { time: '03:00 PM', title: 'Art & Craft Exhibition', venue: 'Citadel Gallery', houseTag: 'House of Highgarden', status: 'scheduled' },
      { time: '07:00 PM', title: 'Battle of Bands', venue: 'Throne Arena', houseTag: 'House of Song & Fire', status: 'scheduled' },
    ],
  },
  {
    dayNumber: 3,
    label: 'Day Three',
    title: 'The Coronation',
    subtitle: 'Grand finals & Pro-Night in the Throne Room',
    items: [
      { time: '12:00 PM', title: 'Esports Grand Finals', venue: 'Storm Arena', houseTag: 'House of Storm’s End', status: 'scheduled' },
      { time: '05:00 PM', title: 'Fashion & Crown Showcase', venue: 'Main Stage', houseTag: 'All Houses', status: 'scheduled' },
      { time: '08:00 PM', title: 'Pro-Night Headline Concert', venue: 'MANIT Main Ground', houseTag: 'The Throne Room', status: 'scheduled' },
    ],
  },
];

export async function ensureSeedData({ force = false } = {}) {
  const sectionCount = await SiteSection.countDocuments();
  if (sectionCount === 0 || force) {
    if (force) {
      await SiteSection.deleteMany({});
      await House.deleteMany({});
      await Event.deleteMany({});
      await CampaignDay.deleteMany({});
      await Announcement.deleteMany({});
    }

    await SiteSection.insertMany(DEFAULT_SECTIONS);
    const createdHouses = await House.insertMany(DEFAULT_HOUSES);

    const houseBySlug = Object.fromEntries(createdHouses.map((h) => [h.slug, h._id]));

    await Event.insertMany([
      {
        house: houseBySlug['house-targaryen-music'],
        title: 'Symphony of Dragons (Battle of Bands)',
        slug: 'symphony-of-dragons',
        category: 'Music',
        description: 'Original compositions and electrifying covers on the main amphitheatre stage.',
        rules: ['4–8 members per band', '15 minutes total stage time including soundcheck', 'No pre-recorded vocals'],
        venue: 'Throne Arena',
        day: 'Day Two',
        time: '07:00 PM',
        prizePool: '₹40,000',
        status: 'upcoming',
        isFeatured: true,
      },
      {
        house: houseBySlug['house-stark-dance'],
        title: 'Footloose in Winterfell',
        slug: 'footloose-in-winterfell',
        category: 'Dance',
        description: 'High-voltage group choreography and 1v1 street dance knockouts.',
        rules: ['6–16 dancers per crew', '6–8 minutes performance window', 'Props allowed with prior approval'],
        venue: 'Main Stage',
        day: 'Day Two',
        time: '11:00 AM',
        prizePool: '₹35,000',
        status: 'upcoming',
        isFeatured: true,
      },
      {
        house: houseBySlug['house-lannister-drama'],
        title: 'Aarambh: Street Play',
        slug: 'aarambh-street-play',
        category: 'Dramatics',
        description: 'Raw acoustic theatre tackling bold social themes in the open courtyard.',
        rules: ['12–20 performers', 'Acoustic instruments only', '20 minutes max'],
        venue: 'Central Courtyard',
        day: 'Day One',
        time: '02:00 PM',
        prizePool: '₹25,000',
        status: 'upcoming',
        isFeatured: false,
      },
      {
        house: houseBySlug['house-tyrell-fine-arts'],
        title: 'Sigil Forge',
        slug: 'sigil-forge',
        category: 'Fine Arts',
        description: 'Design an original house crest and canvas mural within 3 hours.',
        rules: ['Individual or duo', 'Base canvas provided', 'Mixed media permitted'],
        venue: 'Citadel Gallery',
        day: 'Day Two',
        time: '03:00 PM',
        prizePool: '₹15,000',
        status: 'upcoming',
        isFeatured: false,
      },
      {
        house: houseBySlug['house-citadel-literary'],
        title: 'The Maester’s Scroll (Open Mic & Debate)',
        slug: 'maesters-scroll',
        category: 'Literary',
        description: 'Spoken word, slam poetry, and parliamentary debate for sharp tongues.',
        rules: ['4 minutes per poet', 'Original pieces only', 'No hate speech'],
        venue: 'Amphitheatre',
        day: 'Day One',
        time: '06:30 PM',
        prizePool: '₹18,000',
        status: 'upcoming',
        isFeatured: false,
      },
      {
        house: houseBySlug['house-baratheon-esports'],
        title: 'Valorant: Siege of King’s Landing',
        slug: 'valorant-siege',
        category: 'Esports',
        description: '5v5 tactical tournament culminating in a live LAN grand final.',
        rules: ['5+1 roster', 'Standard tournament mode', 'Anti-cheat mandatory'],
        venue: 'Storm Arena',
        day: 'Day Three',
        time: '12:00 PM',
        prizePool: '₹30,000',
        status: 'upcoming',
        isFeatured: true,
      },
    ]);

    await CampaignDay.insertMany(DEFAULT_DAYS);

    await Announcement.insertMany([
      {
        title: 'Gates of Maffick ’26 Opening Soon',
        message: 'Delegate pre-registrations are now open. Pledge your sword to receive early pass access.',
        type: 'update',
        isPinned: true,
        isActive: true,
      },
      {
        title: 'Pro-Night Headliner Reveal',
        message: 'The Raven from the North arrives soon — watch this space for the official artist announcement.',
        type: 'reveal',
        isPinned: false,
        isActive: true,
      },
    ]);
  }

  // Ensure default admin exists
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@maffick.manit.ac.in').toLowerCase();
  const existingAdmin = await AdminUser.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'WinterIsComing@26', 10);
    await AdminUser.create({
      email: adminEmail,
      name: 'Hand of the King',
      passwordHash,
      role: 'admin',
    });
  }
}
