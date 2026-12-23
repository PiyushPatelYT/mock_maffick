'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowDown, Shield, Flame, Crown, Calendar, MapPin } from 'lucide-react';
import { publicApi } from '../services/api';
import { FALLBACK_DAYS } from '../data/fallbackData';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import EmberCanvas from '../components/EmberCanvas';
import CountdownTimer from '../components/CountdownTimer';
import CinematicBackdrop from '../components/CinematicBackdrop';
import Loader from '../components/Loader';

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
};

export default function HomePage() {
  const [bundle, setBundle] = useState(null);
  const [activeDay, setActiveDay] = useState(1);

  useEffect(() => {
    publicApi
      .getSiteBundle()
      .then((res) => setBundle(res.data))
      .catch(() => setBundle(null));
  }, []);

  const sections = bundle?.sections || {};
  const campaignDays = bundle?.campaignDays?.length ? bundle.campaignDays : FALLBACK_DAYS;

  const hero = sections.hero || {
    eyebrow: 'ANNUAL CULTURAL FEST · MANIT BHOPAL',
    title: 'MAFFICK',
    subtitle: 'The realm awakes here — Bhopal beneath fire and shadow.',
    badgeText: 'REGISTRATIONS OPEN',
    imageUrl: '/uploads/dragon-battle-bg.jpg',
    metadata: {
      yearText: '’27',
      dates: '12 – 14 FEB 2027',
      venue: 'MANIT BHOPAL CAMPUS',
      handle: '@maffickmanit',
      targetDate: '2027-02-12T10:00:00+05:30',
    },
  };

  const realm = sections.realm || {
    eyebrow: 'INTRODUCTION · THE REALM',
    title: 'Welcome to Maffick ’27',
    subtitle: 'Six Houses. Three Nights. One Iron Throne.',
    body: 'For three days and nights, the MANIT Bhopal campus transforms into a warring kingdom of art and spectacle. Swear allegiance to one of the six great houses, step into the arena, and claim glory.',
    metadata: { stats: [{ label: 'Great Houses', value: '6' }, { label: 'Competitions', value: '40+' }, { label: 'Footfall', value: '25K+' }] },
  };

  const legends = sections.legends || {
    metadata: {
      cards: [
        { title: 'The Iron Knight', subtitle: 'Steel & Strategy', description: 'For gamers, tacticians, and athletes who never yield when the horn sounds.' },
        { title: 'The Ember Queen', subtitle: 'Voice & Flame', description: 'For those who command the stage in music, drama, and spoken word.' },
        { title: 'The Dragon Rider', subtitle: 'Vision & Craft', description: 'For creators, designers, and performers who soar above the realm.' },
      ],
    },
  };

  const sponsors = sections.sponsors || {
    eyebrow: 'SPONSORSHIP · ROYAL PATRONS',
    title: 'Sponsors & Allies',
    subtitle: 'The guilds and houses powering Maffick ’27.',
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
  };

  const activeDayObj = campaignDays.find((d) => d.dayNumber === activeDay) || campaignDays[0];

  return (
    <div style={{ position: 'relative' }}>
      <Loader />
      <Navbar />

      {/* HERO SECTION */}
      <header
        style={{
          position: 'relative',
          minHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingTop: 'clamp(3rem, 7vw, 5.5rem)',
          paddingBottom: '1.75rem',
          overflow: 'hidden',
          borderBottom: '1px solid rgba(124, 58, 237, 0.35)',
        }}
      >
        <CinematicBackdrop
          imageUrl={hero.imageUrl || '/uploads/dragon-battle-bg.jpg'}
          opacity={0.92}
          duration={26}
          overlay="linear-gradient(90deg, rgba(6,11,38,0.62) 0%, rgba(18,12,48,0.28) 48%, rgba(6,11,38,0.12) 100%), linear-gradient(180deg, rgba(6,11,38,0.12) 0%, rgba(5,8,22,0.75) 100%)"
        />
        <EmberCanvas density={52} />

        <div className="container" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}
          >
            <span
              style={{
                background: 'rgba(220, 38, 38, 0.3)',
                border: '1px solid #dc2626',
                color: '#f8fafc',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.68rem',
                fontWeight: 700,
                letterSpacing: '0.14em',
                padding: '0.28rem 0.7rem',
                borderRadius: '4px',
              }}
            >
              {hero.badgeText || 'REGISTRATIONS OPEN'}
            </span>
            <span className="meta-label" style={{ color: '#e2e8f0' }}>
              {hero.eyebrow || 'ANNUAL CULTURAL FEST · MANIT BHOPAL'}
            </span>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
            <div className="hero-wordmark">
              <h1 className="hero-main">{hero.title || 'MAFFICK'}</h1>
              <span className="hero-year">{hero.metadata?.yearText || '’27'}</span>
            </div>
            <p className="hero-tagline" style={{ marginTop: '0.5rem' }}>{hero.subtitle}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            style={{ display: 'flex', flexWrap: 'wrap', gap: '2.25rem' }}
          >
            <div>
              <div className="hero-meta-label">WHEN</div>
              <div className="hero-meta-value">{hero.metadata?.dates || '12 – 14 FEB 2027'}</div>
            </div>
            <div>
              <div className="hero-meta-label">WHERE</div>
              <div className="hero-meta-value">{hero.metadata?.venue || 'MANIT BHOPAL CAMPUS'}</div>
            </div>
            <div>
              <div className="hero-meta-label">FIRST TO KNOW</div>
              <div className="hero-meta-value">{hero.metadata?.handle || '@maffickmanit'}</div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.3 }}>
            <CountdownTimer targetDate={hero.metadata?.targetDate} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.4 }}
            style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.9rem', marginTop: '0.35rem' }}
          >
            <Link href="/competition" className="btn-crimson">
              ENTER THE REALM <ChevronRight size={15} />
            </Link>
            <a
              href="https://forms.gle/eXYXLAS4ZvYbk9jk8"
              target="_blank"
              rel="noreferrer"
              className="btn-glass"
            >
              REGISTER
            </a>
          </motion.div>
        </div>

        <div
          className="container"
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '2.5rem',
            paddingTop: '1rem',
            borderTop: '1px solid rgba(124,58,237,0.28)',
          }}
        >
          <span className="meta-label" style={{ color: '#94a3b8' }}>IG @MAFFICKMANIT · MANIT BHOPAL</span>
          <a href="#introduction" className="meta-label" style={{ color: '#cbd5e1', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            SCROLL TO ENTER <ArrowDown size={13} />
          </a>
        </div>
      </header>

      {/* 1. INTRODUCTION */}
      <motion.section
        id="introduction"
        className="section-pad"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={fadeUp}
        style={{ position: 'relative', overflow: 'hidden' }}
      >
        <CinematicBackdrop imageUrl="/uploads/got-weirwood.jpg" opacity={0.34} duration={24} />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="grid-2" style={{ alignItems: 'center', marginBottom: '3.5rem' }}>
            <div>
              <p className="meta-label">{realm.eyebrow}</p>
              <h2 className="section-h2" style={{ marginTop: '0.4rem', marginBottom: '0.85rem' }}>{realm.title}</h2>
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', color: '#c084fc', marginBottom: '0.85rem' }}>
                {realm.subtitle}
              </p>
              <p style={{ color: '#cbd5e1', maxWidth: '60ch', lineHeight: 1.7 }}>{realm.body}</p>
            </div>

            <div className="glass-card" style={{ textAlign: 'center', borderColor: 'rgba(220,38,38,0.4)' }}>
              <p className="meta-label" style={{ marginBottom: '1.25rem' }}>THE REALM IN NUMBERS</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                {(realm.metadata?.stats || []).map((st) => (
                  <div key={st.label}>
                    <p style={{ fontFamily: 'var(--font-hero)', fontSize: 'clamp(2rem, 3.5vw, 3rem)', color: '#ef4444' }}>
                      {st.value}
                    </p>
                    <p className="meta-label" style={{ color: '#94a3b8', marginTop: '0.2rem' }}>{st.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid-3">
            {(legends.metadata?.cards || []).map((card, i) => {
              const Icon = i === 0 ? Shield : i === 1 ? Flame : Crown;
              const bgImgs = ['/uploads/got-longclaw.jpg', '/uploads/got-ironthrone.jpg', '/uploads/got-dragonstone.jpg'];
              return (
                <motion.div
                  key={card.title}
                  className="legend-art-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <img src={bgImgs[i % bgImgs.length]} alt={card.title} className="legend-bg" loading="lazy" />
                  <div className="legend-scrim" />
                  <div style={{ position: 'relative', zIndex: 2 }}>
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        margin: '0 auto 0.85rem',
                        display: 'grid',
                        placeItems: 'center',
                        background: 'linear-gradient(135deg, rgba(220,38,38,0.42), rgba(124,58,237,0.48))',
                        border: '1px solid rgba(168,85,247,0.6)',
                      }}
                    >
                      <Icon size={22} color="#f8fafc" />
                    </div>
                    <p className="meta-label">{card.subtitle}</p>
                    <h3 style={{ fontFamily: 'var(--font-got)', fontSize: '1.3rem', marginTop: '0.35rem', marginBottom: '0.45rem', color: '#fff' }}>
                      {card.title}
                    </h3>
                    <p style={{ color: '#cbd5e1', fontSize: '0.94rem' }}>{card.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* 2. MAFFICK NIGHT EXACT LOCATION MAP (Visible after scrolling) */}
      <motion.section
        id="maffick-map"
        className="section-pad"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={fadeUp}
        style={{
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(180deg, rgba(5,8,22,0.96) 0%, rgba(11,17,43,0.85) 100%)',
          borderTop: '1px solid rgba(124,58,237,0.28)',
        }}
      >
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', gap: '2rem' }}>
            <div>
              <p className="meta-label" style={{ color: '#ef4444' }}>EXACT LOCATION · PRO-NIGHT ARENA</p>
              <h2 className="section-h2" style={{ marginTop: '0.4rem', marginBottom: '0.85rem' }}>
                Where Maffick Night Unfolds
              </h2>
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', color: '#c084fc', marginBottom: '0.85rem' }}>
                Central Quadrangle & Main Ground — Marked by the Crimson Pin
              </p>
              <p style={{ color: '#cbd5e1', lineHeight: 1.7, marginBottom: '1.25rem' }}>
                Follow the red marker inside the MANIT Bhopal campus map to reach the Maffick Night Throne Arena—home to headline Pro-Shows, live concerts, and the grand coronation.
              </p>
              <div className="glass-card" style={{ padding: '1.15rem', borderLeft: '4px solid #dc2626', display: 'grid', gap: '0.45rem' }}>
                <span className="meta-label">MAFFICK NIGHT PINPOINT</span>
                <p style={{ fontFamily: 'var(--font-got)', color: '#fff', fontSize: '1.05rem' }}>
                  MANIT Central Arena (Red Marker), Link Road No. 3, Bhopal
                </p>
                <p style={{ color: '#94a3b8', fontSize: '0.86rem' }}>
                  Gates open 6:00 PM onwards · Entry via Delegate Royal Pass
                </p>
              </div>
            </div>

            <motion.div
              className="glass-card"
              whileHover={{ scale: 1.015 }}
              transition={{ duration: 0.3 }}
              style={{
                padding: '0.75rem',
                borderColor: 'rgba(220, 38, 38, 0.55)',
                background: 'rgba(5, 8, 22, 0.92)',
              }}
            >
              <img
                src="/uploads/manit-maffick-map.png"
                alt="Exact location of Entrance and Maffick Night on MANIT Bhopal campus map"
                loading="lazy"
                style={{
                  width: '100%',
                  height: 'auto',
                  display: 'block',
                  borderRadius: '6px',
                  background: '#050816',
                }}
              />
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* 3. TIMELINE MINIATURE */}
      <motion.section
        className="section-pad"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={fadeUp}
        style={{ position: 'relative', overflow: 'hidden', borderBlock: '1px solid rgba(124,58,237,0.3)' }}
      >
        <CinematicBackdrop imageUrl="/uploads/got-winterfell.jpg" opacity={0.42} duration={28} />
        <div className="container" style={{ maxWidth: '900px', position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
            <div>
              <p className="meta-label">TIMELINE MINIATURE</p>
              <h2 className="section-h2" style={{ marginTop: '0.3rem' }}>3-Day Campaign Snapshot</h2>
            </div>
            <Link href="/timeline" className="btn-glass" style={{ padding: '0.55rem 1rem', fontSize: '0.7rem' }}>
              Full Timeline <ChevronRight size={14} />
            </Link>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            {campaignDays.map((day) => (
              <button
                key={day._id}
                type="button"
                onClick={() => setActiveDay(day.dayNumber)}
                className={activeDay === day.dayNumber ? 'btn-crimson' : 'btn-glass'}
                style={{ padding: '0.55rem 1.15rem', fontSize: '0.72rem' }}
              >
                {day.label}
              </button>
            ))}
          </div>

          {activeDayObj && (
            <div className="glass-card" style={{ borderLeft: '4px solid #dc2626' }}>
              <div style={{ marginBottom: '1rem' }}>
                <span className="meta-label">{activeDayObj.label} • {activeDayObj.title}</span>
              </div>
              <div style={{ display: 'grid', gap: '0.65rem' }}>
                {activeDayObj.items.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                      padding: '0.75rem 1rem',
                      background: 'rgba(5, 8, 22, 0.78)',
                      borderRadius: '6px',
                      border: '1px solid rgba(124,58,237,0.25)',
                    }}
                  >
                    <div>
                      <span className="meta-label" style={{ fontSize: '0.62rem' }}>
                        <Calendar size={11} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
                        {item.time} • {item.houseTag}
                      </span>
                      <p style={{ fontFamily: 'var(--font-got)', color: '#fff', fontSize: '0.98rem', marginTop: '0.15rem' }}>{item.title}</p>
                    </div>
                    <span style={{ fontSize: '0.78rem', color: '#cbd5e1', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <MapPin size={13} color="#ef4444" /> {item.venue}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.section>

      {/* 3. SPONSORSHIP */}
      <motion.section
        className="section-pad"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={fadeUp}
        style={{ position: 'relative', overflow: 'hidden' }}
      >
        <CinematicBackdrop imageUrl="/uploads/got-redkeep.jpg" opacity={0.3} duration={26} />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <p className="meta-label">{sponsors.eyebrow}</p>
            <h2 className="section-h2" style={{ marginTop: '0.3rem' }}>{sponsors.title}</h2>
            <p style={{ color: '#94a3b8', marginTop: '0.4rem' }}>{sponsors.subtitle}</p>
          </div>

          <div className="grid-3">
            {(sponsors.metadata?.items || []).map((sp, idx) => (
              <motion.div
                key={sp.name}
                className="glass-card"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06 }}
                style={{ textAlign: 'center', padding: '1.5rem' }}
              >
                <p className="meta-label" style={{ color: '#ef4444' }}>{sp.tier}</p>
                <p style={{ fontFamily: 'var(--font-got)', fontSize: '1.2rem', color: '#fff', marginTop: '0.4rem' }}>
                  {sp.name}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 4. FOOTER */}
      <Footer />
    </div>
  );
}
