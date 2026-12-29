export interface FestEvent {
  title: string;
  category: string;
  day: string;
  time: string;
  venue: string;
  prizePool: string;
  description: string;
  image: string;
}

const RAW_EVENTS: Array<{
  t: string;
  c: string;
  d: string;
  tm: string;
  v: string;
  p: string;
  desc: string;
  i: number;
}> = [
  { t: 'Opening Ceremony & Banner March', c: 'Ceremony', d: 'Day 01', tm: '10:00 AM', v: 'MANIT Main Auditorium', p: 'Grand Parade', desc: 'The six great houses march beneath their banners to ignite the Maffick ’27 torch and proclaim the realm open.', i: 0 },
  { t: 'Street Play (Nukkad Natak)', c: 'Drama', d: 'Day 01', tm: '02:00 PM', v: 'Central Courtyard', p: '₹25,000', desc: 'Raw acoustic theatre tackling bold social stories in the open courtyard with dhol, chants, and high-energy formations.', i: 1 },
  { t: 'Open Mic Night', c: 'Music', d: 'Day 01', tm: '06:30 PM', v: 'Amphitheatre', p: '₹12,000', desc: 'An intimate twilight stage for acoustic singers, storytellers, and stand-up comics under the stars of Bhopal.', i: 2 },
  { t: 'Solo Dance: Crown of Rhythm', c: 'Dance', d: 'Day 01', tm: '11:30 AM', v: 'Main Stage', p: '₹18,000', desc: 'Classical, contemporary, and freestyle soloists battle for the throne with pure musicality and stage command.', i: 5 },
  { t: 'Group Battle: Clash of Crews', c: 'Dance', d: 'Day 02', tm: '03:00 PM', v: 'Main Stage', p: '₹40,000', desc: 'Synchronized choreography, stunts, and formations as top college dance crews collide in a high-stakes showdown.', i: 6 },
  { t: 'Street Face-off (1v1 Cypher)', c: 'Dance', d: 'Day 02', tm: '05:30 PM', v: 'SAC Lawn', p: '₹15,000', desc: 'Krump, popping, locking, and breaking knockouts where live DJ drops decide who rules the cypher.', i: 13 },
  { t: 'Solo Singing: Voice of the Realm', c: 'Music', d: 'Day 01', tm: '01:00 PM', v: 'LRC Auditorium', p: '₹15,000', desc: 'Hindustani classical, sufi, and western vocalists compete with live accompaniment for the golden mic.', i: 7 },
  { t: 'Band War: Symphony of Dragons', c: 'Music', d: 'Day 02', tm: '07:00 PM', v: 'Throne Arena', p: '₹50,000', desc: 'Heavy riffs, soaring solos, and original compositions roar across MANIT’s flagship Battle of Bands.', i: 14 },
  { t: 'Instrumental Duel', c: 'Music', d: 'Day 02', tm: '12:00 PM', v: 'Seminar Hall', p: '₹14,000', desc: 'Guitarists, violinists, sitarists, and percussionists showcase pure instrumental virtuosity.', i: 8 },
  { t: 'Stage Play: Curtain of Iron', c: 'Drama', d: 'Day 02', tm: '02:00 PM', v: 'MANIT Main Auditorium', p: '₹30,000', desc: 'Full-scale proscenium theatre with dramatic lighting, period costumes, and gripping ensemble performances.', i: 9 },
  { t: 'Silent Mime', c: 'Drama', d: 'Day 01', tm: '04:00 PM', v: 'New Teaching Block', p: '₹12,000', desc: 'Expression, precision, and physical storytelling without a single spoken word.', i: 15 },
  { t: 'Parliamentary Debate', c: 'Literary', d: 'Day 01', tm: '11:00 AM', v: 'Citadel Hall', p: '₹18,000', desc: 'Sharp rebuttals and persuasive rhetoric in a 3v3 Asian Parliamentary battle of wits.', i: 10 },
  { t: 'Poetry Slam: Words Are Weapons', c: 'Literary', d: 'Day 01', tm: '05:00 PM', v: 'Amphitheatre', p: '₹12,000', desc: 'Original spoken-word poetry in Hindi and English judged on rhythm, depth, and delivery.', i: 16 },
  { t: 'The Maester’s Grand Quiz', c: 'Literary', d: 'Day 02', tm: '10:30 AM', v: 'LRC Auditorium', p: '₹16,000', desc: 'Pop culture, history, mythology, and lore collide in a multi-round buzzer championship.', i: 4 },
  { t: 'Live Canvas Painting', c: 'Art', d: 'Day 02', tm: '11:00 AM', v: 'Citadel Gallery', p: '₹14,000', desc: 'Three hours on the clock to transform a blank canvas into a medieval fantasy masterpiece.', i: 11 },
  { t: 'Face & Body Sigil Art', c: 'Art', d: 'Day 01', tm: '03:00 PM', v: 'SAC Veranda', p: '₹10,000', desc: 'Intricate house sigils, war paint, and mythical motifs brought to life on live models.', i: 17 },
  { t: 'Through the Raven’s Lens (Photography)', c: 'Art', d: 'Day 03', tm: '10:00 AM', v: 'Campus Wide', p: '₹15,000', desc: 'Capture raw emotion, light, and architecture across the three days of Maffick ’27.', i: 12 },
  { t: 'Valorant: Siege of Storm’s End', c: 'Gaming', d: 'Day 03', tm: '11:00 AM', v: 'Storm Arena (SAC)', p: '₹35,000', desc: '5v5 tactical FPS tournament culminating in a live LAN grand final on stage.', i: 3 },
  { t: 'BGMI Royal Cup', c: 'Gaming', d: 'Day 02', tm: '01:30 PM', v: 'Storm Arena (SAC)', p: '₹28,000', desc: 'Squads drop into Erangel and Miramar for chicken dinners and championship points.', i: 13 },
  { t: 'Grandmaster’s Chess', c: 'Gaming', d: 'Day 01', tm: '12:00 PM', v: 'Indoor Complex', p: '₹12,000', desc: 'Swiss-system rapid chess tournament testing strategy, patience, and endgame nerve.', i: 9 },
  { t: 'Royal Ramp Walk (Panache)', c: 'Fashion', d: 'Day 03', tm: '06:00 PM', v: 'Throne Arena', p: '₹45,000', desc: 'Haute couture meets medieval royalty as college fashion teams own the spotlight.', i: 8 },
  { t: '5-a-Side Futsal Cup', c: 'Sports', d: 'Day 02', tm: '08:30 AM', v: 'MANIT Sports Ground', p: '₹22,000', desc: 'Fast-paced knockout football under the morning sun with roaring house supporters.', i: 2 },
  { t: 'Code of the Citadel', c: 'Tech', d: 'Day 01', tm: '02:30 PM', v: 'CSE Lab Block', p: '₹25,000', desc: 'Algorithmic problem-solving sprint under tight time and memory constraints.', i: 0 },
  { t: 'Robo Race: Iron Chariots', c: 'Tech', d: 'Day 02', tm: '01:00 PM', v: 'Central Quadrangle', p: '₹30,000', desc: 'Custom-built bots race through fire-themed obstacles, ramps, and tight hairpins.', i: 14 },
  { t: 'Themed Costume Cosplay', c: 'Fashion', d: 'Day 02', tm: '04:30 PM', v: 'Open Air Theatre', p: '₹18,000', desc: 'Step onto the stage as iconic warriors, queens, or original fantasy characters.', i: 16 },
  { t: 'Volleyball Championship', c: 'Sports', d: 'Day 01', tm: '09:00 AM', v: 'Volleyball Courts', p: '₹20,000', desc: 'Inter-college spike-and-block battles across three days of knockout action.', i: 10 },
  { t: 'Tug of War: House Pride', c: 'Sports', d: 'Day 03', tm: '03:30 PM', v: 'Sports Ground', p: '₹15,000', desc: 'Raw strength and team grit as rival houses pull for supremacy.', i: 12 },
  { t: '24-Hour Realm Hackathon', c: 'Tech', d: 'Day 01', tm: '05:00 PM', v: 'Innovation Hub', p: '₹50,000', desc: 'Build, ship, and pitch working prototypes in 24 hours of non-stop engineering.', i: 6 },
  { t: 'Iron Islands Treasure Hunt', c: 'Gaming', d: 'Day 02', tm: '11:30 AM', v: 'MANIT Campus', p: '₹20,000', desc: 'Decode cryptic riddles and race across campus landmarks to claim the hidden chest.', i: 15 },
  { t: 'Closing Open Jam & Pro-Night', c: 'Music', d: 'Day 03', tm: '08:00 PM', v: 'MANIT Main Ground', p: 'Headliner Live', desc: 'The grand finale concert and acoustic jam uniting all six houses under one sky.', i: 17 },
];

export const EVENTS_DATA: FestEvent[] = RAW_EVENTS.map((e) => {
  const tileIdx = String(e.i % 18).padStart(2, '0');
  return {
    title: e.t,
    category: e.c,
    day: e.d,
    time: e.tm,
    venue: e.v,
    prizePool: e.p,
    description: e.desc,
    image: `/events/tile-${tileIdx}.jpg`,
  };
});
