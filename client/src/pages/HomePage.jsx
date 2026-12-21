import { useEffect, useState } from 'react';
import {
  Flame,
  Sparkles,
  Calendar,
  MapPin,
  ScrollText,
  ChevronRight,
  Trophy,
  Menu,
  X,
  Users,
  BedDouble,
  Ticket,
  Phone,
  Mail,
} from 'lucide-react';
import { publicApi } from '../services/api';
import EmberCanvas from '../components/EmberCanvas';
import HeraldicDivider from '../components/HeraldicDivider';
import SigilIcon from '../components/SigilIcon';
import RoyalPassCard from '../components/RoyalPassCard';
import HouseEventsModal from '../components/HouseEventsModal';
import RealmMap from '../components/RealmMap';

const NAV_TABS = [
  { id: 'realm', label: 'The Realm' },
  { id: 'events', label: 'Events' },
  { id: 'map', label: 'Map' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'artists', label: 'Artists' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'stay', label: 'Stay' },
  { id: 'contact', label: 'Contact' },
];

export default function HomePage() {
  const [bundle, setBundle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedHouse, setSelectedHouse] = useState(null);
  const [eventFilter, setEventFilter] = useState('All');
  const [activeDay, setActiveDay] = useState(1);
  const [activeTab, setActiveTab] = useState('realm');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    college: 'MANIT Bhopal',
    housePreference: 'Undecided',
    notes: '',
  });
  const [formStatus, setFormStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    publicApi
      .getSiteBundle()
      .then((res) => setBundle(res.data))
      .catch(() => setBundle(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      setScrollPct(total > 0 ? (doc.scrollTop / total) * 100 : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-spy: highlight active tab as user scrolls down the home page
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveTab(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.01 }
    );

    NAV_TABS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [loading]);

  const sections = bundle?.sections || {};
  const houses = bundle?.houses || [];
  const events = bundle?.events || [];
  const campaignDays = bundle?.campaignDays || [];
  const announcements = bundle?.announcements || [];

  const hero = sections.hero || {
    eyebrow: 'MANIT BHOPAL PRESENTS',
    title: 'MAFFICK ’26',
    subtitle: 'When the Dragon Roars, Only Legends Stand',
    body: 'Where eight rival houses gather beneath fire and steel, banners rise, and champions are forged in music, dance, drama, art, words, and battle.',
    ctaText: 'Pledge Your Sword',
    imageUrl: '/uploads/dragon-battle-bg.jpg',
    badgeText: 'CENTRAL INDIA’S GRAND CULTURAL FEST',
  };
  const realm = sections.realm || {
    eyebrow: 'CHAPTER I • THE LORE',
    title: 'The Realm',
    subtitle: 'A Kingdom Awakes',
    body: 'For three days and nights, the MANIT Bhopal campus becomes a living realm. Claim your house banner, step into the arena, and fight for eternal glory across eight great houses.',
  };
  const legends = sections.legends || {
    eyebrow: 'ARCHETYPES OF THE ARENA',
    title: 'Legends of Maffick',
    subtitle: 'Who will you be when the gates open?',
    metadata: {
      cards: [
        { title: 'The Iron Knight', subtitle: 'Steel & Strategy', description: 'For gamers, tacticians, and athletes who never yield when the horn sounds.', sigil: 'shield' },
        { title: 'The Ember Queen', subtitle: 'Voice & Flame', description: 'For those who command the stage in music, drama, and spoken word.', sigil: 'flame' },
        { title: 'The Dragon Rider', subtitle: 'Vision & Craft', description: 'For creators, designers, and performers who soar above the realm.', sigil: 'crown' },
      ],
    },
  };
  const housesIntro = sections.houses_intro || {
    eyebrow: 'CHAPTER II • EVENTS & GREAT HOUSES',
    title: 'Choose Your House',
    subtitle: 'Eight banners. Eight disciplines of war and art.',
    body: 'Tap any house banner to inspect its trials, or filter all events below.',
  };
  const pronight = sections.pronight || {
    eyebrow: 'CHAPTER V • ARTISTS & PRO-NIGHT',
    title: 'The Throne Room',
    subtitle: 'The throne room opens for the biggest night of the fest.',
    body: 'The headline artist will be revealed soon. Prepare for an unforgettable night under the stars of Bhopal.',
    badgeText: 'REVEAL PENDING',
    imageUrl: '/uploads/ref-image-1.jpg',
    metadata: { revealed: false, artistName: 'To Be Revealed', stage: 'MANIT Main Ground' },
  };
  const royalPass = sections.royal_pass || {
    eyebrow: 'CHAPTER VII • STAY & ROYAL PASS',
    title: 'The Royal Pass & Stay',
    subtitle: 'Your delegate card to the kingdom.',
    body: 'All-access entry to flagship arenas, Pro-Night, and outstation hospitality.',
    metadata: { cardTitle: 'Maffick ’26', holderPlaceholder: 'Your Name Here', footerLabel: 'Delegate Card • MANIT Bhopal', price: 'TBA' },
  };
  const campaignIntro = sections.campaign_intro || {
    eyebrow: 'CHAPTER IV • THE THREE-DAY CAMPAIGN',
    title: 'Schedule',
    subtitle: 'Day-wise chronicle of trials, battles, and Pro-Nights.',
  };
  const pledge = sections.pledge || {
    eyebrow: 'CHAPTER VIII • CONTACT & REGISTRATION',
    title: 'Pledge Your Sword',
    subtitle: 'Register your interest or reach the Citadel.',
    ctaText: 'Register Allegiance',
  };
  const footer = sections.footer || {
    title: 'Maffick ’26, MANIT Bhopal',
    body: 'Sponsors and contact details coming soon. Forged in Obsidian & Gold.',
  };

  const handlePledgeSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormStatus({ type: '', message: '' });
    try {
      const res = await publicApi.register(form);
      setFormStatus({ type: 'success', message: res.data.message });
      setForm({ name: '', email: '', phone: '', college: 'MANIT Bhopal', housePreference: 'Undecided', notes: '' });
    } catch (err) {
      setFormStatus({
        type: 'error',
        message: err.response?.data?.error || 'The raven could not reach the Citadel. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const selectedHouseEvents = selectedHouse
    ? events.filter((ev) => ev.house?._id === selectedHouse._id || ev.house === selectedHouse._id)
    : [];

  const categories = ['All', ...Array.from(new Set(events.map((e) => e.category).filter(Boolean)))];
  const filteredEvents = eventFilter === 'All' ? events : events.filter((e) => e.category === eventFilter);
  const activeDayObj = campaignDays.find((d) => d.dayNumber === activeDay) || campaignDays[0];

  return (
    <div style={{ position: 'relative' }}>
      <div className="valyrian-progress" style={{ width: `${scrollPct}%` }} />

      {/* Fixed Atmospheric Dragon Battle Background */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          backgroundImage: `linear-gradient(180deg, rgba(7,7,9,0.52) 0%, rgba(7,7,9,0.86) 52%, rgba(7,7,9,0.96) 100%), url(${hero.imageUrl || '/uploads/dragon-battle-bg.jpg'})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'contrast(1.06) saturate(0.96)',
        }}
      />

      {/* Raven Dispatch Live Updates */}
      {announcements.length > 0 && (
        <div className="raven-bar">
          <span className="wax-seal" style={{ padding: '0.2rem 0.6rem', fontSize: '0.62rem' }}>
            <Flame size={12} /> RAVEN DISPATCH
          </span>
          <span>
            <strong>{announcements[0].title}:</strong> {announcements[0].message}
          </span>
        </div>
      )}

      {/* Citadel Sticky Navigation with Scroll-Spy */}
      <nav className="citadel-nav">
        <div className="container citadel-nav-inner">
          <a href="#top" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', textDecoration: 'none' }}>
            {hero.metadata?.crestUrl && (
              <img src={hero.metadata.crestUrl} alt="Maffick Crest" style={{ width: '32px', height: '32px', objectFit: 'contain' }} />
            )}
            <span className="t-micro" style={{ fontSize: '0.88rem', color: 'var(--gold-bright)' }}>
              MAFFICK ’26
            </span>
          </a>

          <ul className="nav-links">
            {NAV_TABS.map((tab) => (
              <li key={tab.id}>
                <a href={`#${tab.id}`} className={activeTab === tab.id ? 'active' : ''}>
                  {tab.label}
                </a>
              </li>
            ))}
          </ul>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <a href="#contact" className="btn-valyrian" style={{ padding: '0.5rem 1rem', fontSize: '0.7rem' }}>
              Register
            </a>
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="btn-obsidian"
              style={{ padding: '0.45rem 0.6rem', display: 'none' }}
              id="mobile-nav-toggle"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--gold-dim)', background: 'rgba(7,7,9,0.96)', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {NAV_TABS.map((tab) => (
              <a
                key={tab.id}
                href={`#${tab.id}`}
                onClick={() => setMobileMenuOpen(false)}
                className="t-micro"
                style={{
                  textDecoration: 'none',
                  padding: '0.4rem 0.7rem',
                  border: activeTab === tab.id ? '1px solid var(--gold)' : '1px solid transparent',
                  borderRadius: '4px',
                }}
              >
                {tab.label}
              </a>
            ))}
          </div>
        )}
      </nav>

      {/* HERO SECTION */}
      <header
        id="top"
        style={{
          position: 'relative',
          minHeight: '88vh',
          display: 'grid',
          placeItems: 'center',
          textAlign: 'center',
          overflow: 'hidden',
          paddingBlock: '5rem',
          borderBottom: '1px solid rgba(201,162,39,0.24)',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(180deg, rgba(7,7,9,0.45) 0%, rgba(7,7,9,0.32) 45%, rgba(7,7,9,0.94) 100%), url(${hero.imageUrl || '/uploads/dragon-battle-bg.jpg'})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            zIndex: 0,
          }}
        />
        <EmberCanvas density={52} />

        <div className="container" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.15rem' }}>
          {hero.badgeText && <span className="wax-seal"><Sparkles size={13} /> {hero.badgeText}</span>}
          <p className="t-micro" style={{ marginTop: '0.25rem' }}>{hero.eyebrow}</p>
          <h1 className="t-display">{hero.title}</h1>
          <HeraldicDivider />
          <p className="t-lead" style={{ maxWidth: '42ch' }}>{hero.subtitle}</p>
          <p className="t-body" style={{ color: '#dfd6c5' }}>{hero.body}</p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center', marginTop: '0.75rem' }}>
            <a href="#contact" className="btn-valyrian">
              {hero.ctaText || 'Pledge Your Sword'} <ChevronRight size={16} />
            </a>
            <a href="#events" className="btn-obsidian">Explore 8 Houses & Events</a>
            <a href="#map" className="btn-obsidian">Realm Map</a>
          </div>
        </div>
      </header>

      {/* TAB 1: THE REALM + LEGENDS */}
      <section id="realm" className="section-pad">
        <div className="container">
          <div className="grid-2" style={{ marginBottom: '4rem' }}>
            <div>
              <p className="t-micro">{realm.eyebrow}</p>
              <h2 className="t-h2" style={{ marginTop: '0.4rem', marginBottom: '1rem' }}>{realm.title}</h2>
              <p className="t-lead" style={{ color: 'var(--gold-bright)', marginBottom: '1rem' }}>{realm.subtitle}</p>
              <p className="t-body">{realm.body}</p>
            </div>
            <div className="got-card" style={{ textAlign: 'center' }}>
              <p className="t-micro" style={{ marginBottom: '1.25rem' }}>CHRONICLES OF MANIT</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                {(realm.metadata?.stats || [
                  { label: 'Great Houses', value: '8' },
                  { label: 'Trials & Events', value: '45+' },
                  { label: 'Footfall', value: '25K+' },
                ]).map((st) => (
                  <div key={st.label}>
                    <p className="t-h2" style={{ color: 'var(--gold-bright)', fontSize: 'clamp(1.6rem, 2.5vw, 2.4rem)' }}>
                      {st.value}
                    </p>
                    <p className="t-micro" style={{ color: 'var(--ash)', marginTop: '0.25rem' }}>{st.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="section-header" style={{ marginBottom: '2.5rem' }}>
            <p className="t-micro">{legends.eyebrow}</p>
            <h3 className="t-h2" style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.4rem)' }}>{legends.title}</h3>
            <HeraldicDivider />
          </div>
          <div className="grid-3">
            {(legends.metadata?.cards || []).map((card) => (
              <article key={card.title} className="got-card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', border: '1px solid var(--gold-dim)', display: 'grid', placeItems: 'center', background: 'rgba(201,162,39,0.08)' }}>
                  <SigilIcon name={card.sigil} size={26} />
                </div>
                <span className="t-micro" style={{ fontSize: '0.68rem' }}>{card.subtitle}</span>
                <h3 className="t-h3">{card.title}</h3>
                <p className="t-body" style={{ fontSize: '1rem' }}>{card.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* TAB 2: EVENTS & 8 GREAT HOUSES */}
      <section id="events" className="section-pad" style={{ background: 'rgba(10, 11, 16, 0.72)' }}>
        <div className="container">
          <div className="section-header">
            <p className="t-micro">{housesIntro.eyebrow}</p>
            <h2 className="t-h2">{housesIntro.title}</h2>
            <HeraldicDivider />
            <p className="t-body">{housesIntro.subtitle} {housesIntro.body}</p>
          </div>

          {loading ? (
            <p className="t-body" style={{ textAlign: 'center', marginInline: 'auto' }}>Summoning the Eight Great Houses…</p>
          ) : (
            <div className="grid-4" style={{ marginBottom: '4rem' }}>
              {houses.map((house) => {
                const count = events.filter((e) => e.house?._id === house._id || e.house === house._id).length;
                return (
                  <button
                    key={house._id}
                    type="button"
                    onClick={() => setSelectedHouse(house)}
                    className="house-banner-card"
                    style={{ borderTop: `3px solid ${house.accentColor || 'var(--gold)'}` }}
                  >
                    {house.bannerImage && <img src={house.bannerImage} alt={`${house.name} Banner`} loading="lazy" />}
                    <div className="house-banner-overlay">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <SigilIcon name={house.sigilName} size={20} color={house.accentColor || '#EBD078'} />
                        <span className="wax-seal" style={{ fontSize: '0.62rem', padding: '0.25rem 0.65rem' }}>
                          {count} {count === 1 ? 'Trial' : 'Trials'}
                        </span>
                      </div>
                      <p className="t-micro" style={{ fontSize: '0.66rem', color: house.accentColor || 'var(--gold)' }}>
                        {house.archetype}
                      </p>
                      <h3 className="t-h3" style={{ fontSize: '1.22rem', marginTop: '0.2rem' }}>{house.name}</h3>
                      <p style={{ fontStyle: 'italic', color: 'var(--parchment)', fontSize: '0.88rem', opacity: 0.9, marginTop: '0.2rem' }}>
                        “{house.motto}”
                      </p>
                      <span className="t-micro" style={{ fontSize: '0.65rem', marginTop: '0.65rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        Inspect Banner <ChevronRight size={13} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Filterable Events Directory (Retina-style) */}
          <div style={{ borderTop: '1px solid var(--gold-dim)', paddingTop: '3rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
              <div>
                <p className="t-micro">ARENA DIRECTORY</p>
                <h3 className="t-h3" style={{ fontSize: '1.65rem' }}>All Trials & Competitions</h3>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setEventFilter(cat)}
                    className={eventFilter === cat ? 'btn-valyrian' : 'btn-obsidian'}
                    style={{ padding: '0.45rem 0.9rem', fontSize: '0.7rem' }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid-3">
              {filteredEvents.map((ev) => (
                <article key={ev._id} className="got-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="t-micro" style={{ fontSize: '0.66rem' }}>{ev.category}</span>
                    <span className="wax-seal" style={{ fontSize: '0.6rem', padding: '0.2rem 0.55rem' }}>{ev.status}</span>
                  </div>
                  <h4 className="t-h3" style={{ fontSize: '1.2rem' }}>{ev.title}</h4>
                  <p className="t-body" style={{ fontSize: '0.96rem' }}>{ev.description}</p>
                  <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid rgba(201,162,39,0.16)', display: 'flex', flexWrap: 'wrap', gap: '0.85rem', fontFamily: 'var(--font-ui)', fontSize: '0.78rem', color: 'var(--ash)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><Calendar size={13} color="#C9A227" /> {ev.day}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><MapPin size={13} color="#C9A227" /> {ev.venue}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><Trophy size={13} color="#C9A227" /> {ev.prizePool}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TAB 3: REALM MAP */}
      <section id="map" className="section-pad">
        <div className="container">
          <div className="section-header">
            <p className="t-micro">CHAPTER III • CAMPUS TOPOGRAPHY</p>
            <h2 className="t-h2">The Realm Map</h2>
            <HeraldicDivider />
            <p className="t-body">Navigate stages, arenas, registration gates, and delegate hostels across MANIT Bhopal.</p>
          </div>
          <RealmMap />
        </div>
      </section>

      {/* TAB 4: SCHEDULE */}
      <section id="schedule" className="section-pad" style={{ background: 'rgba(10, 11, 16, 0.72)' }}>
        <div className="container">
          <div className="section-header">
            <p className="t-micro">{campaignIntro.eyebrow}</p>
            <h2 className="t-h2">{campaignIntro.title}</h2>
            <HeraldicDivider />
            <p className="t-body">{campaignIntro.subtitle}</p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
            {campaignDays.map((day) => (
              <button
                key={day._id}
                type="button"
                onClick={() => setActiveDay(day.dayNumber)}
                className={activeDay === day.dayNumber ? 'btn-valyrian' : 'btn-obsidian'}
                style={{ padding: '0.65rem 1.4rem' }}
              >
                {day.label}
              </button>
            ))}
          </div>

          {activeDayObj && (
            <div className="got-card" style={{ maxWidth: '860px', marginInline: 'auto' }}>
              <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--gold-dim)', paddingBottom: '1rem' }}>
                <span className="t-micro">{activeDayObj.label}</span>
                <h3 className="t-h3" style={{ marginTop: '0.25rem' }}>{activeDayObj.title}</h3>
                <p className="t-body" style={{ fontSize: '0.98rem' }}>{activeDayObj.subtitle}</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {activeDayObj.items.map((item, idx) => (
                  <div
                    key={item._id || idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                      padding: '0.9rem 1rem',
                      background: 'rgba(7,7,9,0.78)',
                      border: '1px solid rgba(201,162,39,0.18)',
                      borderRadius: '4px',
                    }}
                  >
                    <div>
                      <p className="t-micro" style={{ fontSize: '0.7rem' }}>
                        <Calendar size={12} style={{ verticalAlign: 'middle', marginRight: '0.35rem' }} />
                        {item.time} • {item.houseTag}
                      </p>
                      <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.08rem', color: 'var(--parchment)', marginTop: '0.2rem' }}>
                        {item.title}
                      </p>
                    </div>
                    <span style={{ fontFamily: 'var(--font-ui)', fontSize: '0.8rem', color: 'var(--ash)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <MapPin size={14} color="#C9A227" /> {item.venue}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* TAB 5: ARTISTS & PRO-NIGHT */}
      <section
        id="artists"
        className="section-pad"
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderBlock: '1px solid rgba(201,162,39,0.22)',
          background: 'radial-gradient(circle at center, rgba(139,30,30,0.22), rgba(7,7,9,0.92) 72%)',
        }}
      >
        <EmberCanvas density={28} />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="section-header">
            <p className="t-micro">{pronight.eyebrow}</p>
            <h2 className="t-h2">Artists & Pro-Night</h2>
            <HeraldicDivider />
          </div>

          <div className="grid-2" style={{ gap: '2rem', alignItems: 'center' }}>
            <div className="got-card" style={{ padding: 0, overflow: 'hidden' }}>
              <img
                src={pronight.imageUrl || '/uploads/ref-image-1.jpg'}
                alt="Throne Room Pro-Night"
                style={{ width: '100%', height: '360px', objectFit: 'cover', display: 'block' }}
              />
            </div>
            <div className="got-card" style={{ padding: 'clamp(1.75rem, 4vw, 2.75rem)' }}>
              <span className="wax-seal" style={{ marginBottom: '1rem' }}>
                {pronight.metadata?.revealed ? 'HEADLINER REVEALED' : pronight.badgeText || 'REVEAL PENDING'}
              </span>
              <h3 className="t-h2" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', marginBottom: '0.5rem' }}>
                {pronight.metadata?.revealed ? pronight.metadata.artistName : pronight.title}
              </h3>
              <p className="t-lead" style={{ color: 'var(--gold-bright)', marginBottom: '0.85rem' }}>
                {pronight.subtitle}
              </p>
              <p className="t-body" style={{ marginBottom: '1.5rem' }}>{pronight.body}</p>
              <a href="#stay" className="btn-valyrian">
                {pronight.ctaText || 'Claim Royal Pass'}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* TAB 6: HD GALLERY */}
      <section id="gallery" className="section-pad">
        <div className="container">
          <div className="section-header">
            <p className="t-micro">CHAPTER VI • VISUAL CHRONICLES</p>
            <h2 className="t-h2">The Realm Gallery</h2>
            <HeraldicDivider />
            <p className="t-body">High-definition artwork and banners of the Eight Houses of Maffick ’26.</p>
          </div>

          <div className="grid-3">
            {[
              { src: '/uploads/dragon-battle-bg.jpg', title: 'Field of Fire', sub: 'The Dragon & The Knight' },
              { src: '/uploads/eight-houses-banner.jpg', title: 'Banners of the Realm', sub: 'All Eight Great Houses' },
              { src: '/uploads/ref-image-1.jpg', title: 'The Iron Throne', sub: 'Seat of Pro-Night Glory' },
            ].map((item) => (
              <figure key={item.title} className="got-card" style={{ padding: 0, overflow: 'hidden' }}>
                <img
                  src={item.src}
                  alt={item.title}
                  loading="lazy"
                  style={{ width: '100%', height: '240px', objectFit: 'cover', display: 'block' }}
                />
                <figcaption style={{ padding: '1rem 1.25rem' }}>
                  <p className="t-micro" style={{ fontSize: '0.65rem' }}>{item.sub}</p>
                  <p className="t-h3" style={{ fontSize: '1.15rem', marginTop: '0.2rem' }}>{item.title}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* TAB 7: STAY, INFO & ROYAL PASS */}
      <section id="stay" className="section-pad" style={{ background: 'rgba(10, 11, 16, 0.72)' }}>
        <div className="container grid-2">
          <div>
            <p className="t-micro">{royalPass.eyebrow}</p>
            <h2 className="t-h2" style={{ marginTop: '0.4rem', marginBottom: '1rem' }}>{royalPass.title}</h2>
            <p className="t-lead" style={{ color: 'var(--gold-bright)', marginBottom: '0.85rem' }}>{royalPass.subtitle}</p>
            <p className="t-body" style={{ marginBottom: '1.5rem' }}>{royalPass.body}</p>

            <div style={{ display: 'grid', gap: '0.85rem', marginBottom: '1.75rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <Ticket size={20} color="#C9A227" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
                <p className="t-body" style={{ fontSize: '0.98rem' }}><strong>Delegate Check-in:</strong> Present your college ID and registration code at the Gate of Swords.</p>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <BedDouble size={20} color="#C9A227" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
                <p className="t-body" style={{ fontSize: '0.98rem' }}><strong>Outstation Stay:</strong> Dedicated hostel blocks at Raven’s Keep with 24×7 hospitality support.</p>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <Users size={20} color="#C9A227" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
                <p className="t-body" style={{ fontSize: '0.98rem' }}><strong>Contingent Passes:</strong> Group privileges available for visiting college delegations.</p>
              </div>
            </div>

            <a href="#contact" className="btn-valyrian">{royalPass.ctaText || 'Reserve Your Pass'}</a>
          </div>

          <RoyalPassCard
            cardTitle={royalPass.metadata?.cardTitle}
            holderPlaceholder={royalPass.metadata?.holderPlaceholder}
            footerLabel={royalPass.metadata?.footerLabel}
            price={royalPass.metadata?.price}
          />
        </div>
      </section>

      {/* TAB 8: CONTACT & PLEDGE YOUR SWORD */}
      <section id="contact" className="section-pad">
        <div className="container" style={{ maxWidth: '820px' }}>
          <div className="section-header" style={{ marginBottom: '2rem' }}>
            <p className="t-micro">{pledge.eyebrow}</p>
            <h2 className="t-h2">{pledge.title}</h2>
            <HeraldicDivider />
            <p className="t-body">{pledge.body || pledge.subtitle}</p>
          </div>

          <form onSubmit={handlePledgeSubmit} className="got-card" style={{ display: 'grid', gap: '1.1rem', marginBottom: '2rem' }}>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div>
                <label className="t-micro" style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.68rem' }}>Full Name *</label>
                <input className="got-input" required placeholder="Jon Snow" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="t-micro" style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.68rem' }}>Email *</label>
                <input className="got-input" type="email" required placeholder="jon@manit.ac.in" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>

            <div className="grid-2" style={{ gap: '1rem' }}>
              <div>
                <label className="t-micro" style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.68rem' }}>Phone *</label>
                <input className="got-input" required placeholder="+91 98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <label className="t-micro" style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.68rem' }}>Preferred House</label>
                <select className="got-select" value={form.housePreference} onChange={(e) => setForm({ ...form, housePreference: e.target.value })}>
                  <option value="Undecided">Undecided</option>
                  {houses.map((h) => (
                    <option key={h._id} value={h.name}>{h.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="t-micro" style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.68rem' }}>Institute / College</label>
              <input className="got-input" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
            </div>

            {formStatus.message && (
              <div
                style={{
                  padding: '0.85rem 1rem',
                  borderRadius: '4px',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '0.88rem',
                  background: formStatus.type === 'success' ? 'rgba(46, 125, 50, 0.2)' : 'rgba(139, 30, 30, 0.28)',
                  border: `1px solid ${formStatus.type === 'success' ? '#4caf50' : '#c93838'}`,
                  color: 'var(--parchment)',
                }}
              >
                {formStatus.message}
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-valyrian" style={{ width: '100%' }}>
              <ScrollText size={16} /> {submitting ? 'Dispatching Raven…' : pledge.ctaText || 'Register Allegiance'}
            </button>
          </form>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="got-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <Mail size={22} color="#C9A227" />
              <div>
                <p className="t-micro" style={{ fontSize: '0.65rem' }}>CITADEL DISPATCH</p>
                <p style={{ fontFamily: 'var(--font-ui)', fontSize: '0.92rem' }}>{footer.metadata?.email || 'maffick@manit.ac.in'}</p>
              </div>
            </div>
            <div className="got-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <Phone size={22} color="#C9A227" />
              <div>
                <p className="t-micro" style={{ fontSize: '0.65rem' }}>CAMPUS LOCATION</p>
                <p style={{ fontFamily: 'var(--font-ui)', fontSize: '0.92rem' }}>{footer.metadata?.location || 'MANIT Bhopal, Link Road No. 3'}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid var(--gold-dim)', paddingBlock: '3rem', textAlign: 'center', background: '#050507' }}>
        <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem' }}>
          <p className="t-h3" style={{ fontSize: '1.35rem' }}>{footer.title}</p>
          <p className="t-body" style={{ fontSize: '0.98rem' }}>{footer.body}</p>
          <p style={{ fontFamily: 'var(--font-ui)', fontSize: '0.78rem', color: 'var(--steel)', marginTop: '0.5rem' }}>
            {footer.metadata?.location || 'MANIT Campus, Bhopal'} • {footer.metadata?.email || 'maffick@manit.ac.in'}
          </p>
        </div>
      </footer>

      <HouseEventsModal
        house={selectedHouse}
        events={selectedHouseEvents}
        onClose={() => setSelectedHouse(null)}
      />
    </div>
  );
}
