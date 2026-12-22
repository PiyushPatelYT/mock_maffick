import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  RefreshCw,
  LogOut,
  FileEdit,
  Image as ImageIcon,
  Swords,
  Flame,
  Users,
  Trash2,
  Download,
  ExternalLink,
} from 'lucide-react';
import { adminApi, publicApi } from '../services/api';

const TABS = [
  { id: 'sections', label: 'Titles & Sections', icon: FileEdit },
  { id: 'media', label: 'Images & Media', icon: ImageIcon },
  { id: 'events', label: 'Events & Houses', icon: Swords },
  { id: 'updates', label: 'Event Updates', icon: Flame },
  { id: 'registrations', label: 'Registrations', icon: Users },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('sections');
  const [stats, setStats] = useState(null);
  const [sections, setSections] = useState([]);
  const [selectedKey, setSelectedKey] = useState('hero');
  const [sectionDraft, setSectionDraft] = useState(null);
  const [mediaList, setMediaList] = useState([]);
  const [houses, setHouses] = useState([]);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [toast, setToast] = useState('');

  const [newEvent, setNewEvent] = useState({
    house: '',
    title: '',
    category: 'Competition',
    description: '',
    venue: 'Main Stage',
    day: 'Day One',
    time: '04:00 PM',
    prizePool: 'â‚¹20,000',
    status: 'upcoming',
  });

  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    message: '',
    type: 'update',
    isPinned: true,
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadAll = async () => {
    try {
      const [stRes, secRes, medRes, pubRes, annRes, regRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getSections(),
        adminApi.listMedia(),
        publicApi.getSiteBundle(),
        adminApi.getAnnouncements(),
        adminApi.getRegistrations(),
      ]);
      setStats(stRes.data);
      setSections(secRes.data);
      setMediaList(medRes.data);
      setHouses(pubRes.data.houses || []);
      setEvents(pubRes.data.events || []);
      setAnnouncements(annRes.data);
      setRegistrations(regRes.data);
      if (pubRes.data.houses?.length && !newEvent.house) {
        setNewEvent((prev) => ({ ...prev, house: pubRes.data.houses[0]._id }));
      }
      const current = secRes.data.find((s) => s.key === selectedKey) || secRes.data[0];
      if (current) setSectionDraft({ ...current });
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('maffick_admin_token');
        navigate('/login');
      }
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('maffick_admin_token')) {
      navigate('/login');
      return;
    }
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const found = sections.find((s) => s.key === selectedKey);
    if (found) setSectionDraft({ ...found });
  }, [selectedKey, sections]);

  const handleSaveSection = async (e) => {
    e.preventDefault();
    if (!sectionDraft) return;
    await adminApi.updateSection(sectionDraft.key, sectionDraft);
    notify(`Updated "${sectionDraft.key}" & purged Redis cache.`);
    loadAll();
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await adminApi.uploadMedia(file);
    notify(`Uploaded ${res.data.filename}`);
    loadAll();
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    await adminApi.createEvent(newEvent);
    setNewEvent({ ...newEvent, title: '', description: '' });
    notify('Event created & cache refreshed.');
    loadAll();
  };

  const handleEventStatus = async (ev, status) => {
    await adminApi.updateEvent(ev._id, { status });
    notify(`Event "${ev.title}" marked ${status}.`);
    loadAll();
  };

  const handleDeleteEvent = async (id) => {
    await adminApi.deleteEvent(id);
    notify('Event removed.');
    loadAll();
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    await adminApi.createAnnouncement(newAnnouncement);
    setNewAnnouncement({ title: '', message: '', type: 'update', isPinned: true });
    notify('Raven Dispatch published!');
    loadAll();
  };

  const handleDeleteAnnouncement = async (id) => {
    await adminApi.deleteAnnouncement(id);
    notify('Dispatch removed.');
    loadAll();
  };

  const handlePurgeCache = async () => {
    const res = await adminApi.purgeCache();
    notify(`Redis purged (${res.data.keysRemoved} keys removed).`);
    loadAll();
  };

  const exportCsv = () => {
    const header = 'Name,Email,Phone,College,House,Status,CreatedAt\n';
    const rows = registrations
      .map((r) => `"${r.name}","${r.email}","${r.phone}","${r.college}","${r.housePreference}","${r.status}","${r.createdAt}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'maffick26-registrations.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const logout = () => {
    localStorage.removeItem('maffick_admin_token');
    navigate('/login');
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
      {/* Top Bar */}
      <header className="citadel-nav">
        <div className="container citadel-nav-inner" style={{ flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ShieldCheck size={24} color="#EBD078" />
            <div>
              <p className="t-micro" style={{ fontSize: '0.68rem' }}>SMALL COUNCIL PORTAL</p>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem' }}>Maffick â€™26 CMS</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span className="wax-seal">
              Redis: {stats?.redis?.connected ? 'CONNECTED' : 'FALLBACK'}
            </span>
            <button type="button" onClick={handlePurgeCache} className="btn-obsidian" style={{ padding: '0.5rem 0.9rem', fontSize: '0.72rem' }}>
              <RefreshCw size={14} /> Purge Cache
            </button>
            <a href={import.meta.env.VITE_PUBLIC_URL || "http://localhost:3000"} target="_blank" rel="noreferrer" className="btn-obsidian" style={{ padding: '0.5rem 0.9rem', fontSize: '0.72rem' }}>
              <ExternalLink size={14} /> View Site
            </a>
            <button type="button" onClick={logout} className="btn-obsidian" style={{ padding: '0.5rem 0.9rem', fontSize: '0.72rem', borderColor: 'rgba(201,56,56,0.5)' }}>
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="container" style={{ marginTop: '2rem' }}>
        {toast && (
          <div style={{ marginBottom: '1rem', padding: '0.85rem 1.15rem', background: 'rgba(201,162,39,0.16)', border: '1px solid var(--gold)', borderRadius: '4px', fontFamily: 'var(--font-ui)', fontSize: '0.9rem' }}>
            {toast}
          </div>
        )}

        {/* Stats Row */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            {[
              { label: 'Sections', value: stats.counts.sections },
              { label: 'Houses', value: stats.counts.houses },
              { label: 'Events', value: stats.counts.events },
              { label: 'Live Updates', value: stats.counts.announcements },
              { label: 'Pledges', value: stats.counts.registrations },
            ].map((c) => (
              <div key={c.label} className="got-card" style={{ padding: '1.1rem', textAlign: 'center' }}>
                <p className="t-h3" style={{ fontSize: '1.75rem' }}>{c.value}</p>
                <p className="t-micro" style={{ color: 'var(--ash)', marginTop: '0.2rem' }}>{c.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tab Bar */}
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '1.75rem' }}>
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={tab === t.id ? 'btn-valyrian' : 'btn-obsidian'}
                style={{ padding: '0.65rem 1.1rem', fontSize: '0.75rem' }}
              >
                <Icon size={15} /> {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: TITLES & SECTIONS */}
        {tab === 'sections' && sectionDraft && (
          <div className="grid-2" style={{ alignItems: 'start', gridTemplateColumns: '260px 1fr' }}>
            <div className="got-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <p className="t-micro" style={{ marginBottom: '0.4rem' }}>SELECT SECTION</p>
              {sections.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setSelectedKey(s.key)}
                  style={{
                    textAlign: 'left',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '4px',
                    border: '1px solid',
                    borderColor: selectedKey === s.key ? 'var(--gold)' : 'transparent',
                    background: selectedKey === s.key ? 'rgba(201,162,39,0.14)' : 'transparent',
                    color: 'var(--parchment)',
                    fontFamily: 'var(--font-ui)',
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                  }}
                >
                  {s.title} <span style={{ color: 'var(--ash)', fontSize: '0.75rem' }}>({s.key})</span>
                </button>
              ))}
            </div>

            <form onSubmit={handleSaveSection} className="got-card" style={{ display: 'grid', gap: '1rem' }}>
              <h2 className="t-h3">Edit Section: {sectionDraft.key}</h2>
              <div className="grid-2" style={{ gap: '1rem' }}>
                <div>
                  <label className="t-micro" style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.66rem' }}>Eyebrow</label>
                  <input
                    className="got-input"
                    value={sectionDraft.eyebrow || ''}
                    onChange={(e) => setSectionDraft({ ...sectionDraft, eyebrow: e.target.value })}
                  />
                </div>
                <div>
                  <label className="t-micro" style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.66rem' }}>Badge Text</label>
                  <input
                    className="got-input"
                    value={sectionDraft.badgeText || ''}
                    onChange={(e) => setSectionDraft({ ...sectionDraft, badgeText: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="t-micro" style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.66rem' }}>Main Title</label>
                <input
                  className="got-input"
                  value={sectionDraft.title || ''}
                  onChange={(e) => setSectionDraft({ ...sectionDraft, title: e.target.value })}
                />
              </div>

              <div>
                <label className="t-micro" style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.66rem' }}>Subtitle</label>
                <input
                  className="got-input"
                  value={sectionDraft.subtitle || ''}
                  onChange={(e) => setSectionDraft({ ...sectionDraft, subtitle: e.target.value })}
                />
              </div>

              <div>
                <label className="t-micro" style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.66rem' }}>Body Copy</label>
                <textarea
                  className="got-textarea"
                  rows={3}
                  value={sectionDraft.body || ''}
                  onChange={(e) => setSectionDraft({ ...sectionDraft, body: e.target.value })}
                />
              </div>

              <div className="grid-2" style={{ gap: '1rem' }}>
                <div>
                  <label className="t-micro" style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.66rem' }}>CTA Button Text</label>
                  <input
                    className="got-input"
                    value={sectionDraft.ctaText || ''}
                    onChange={(e) => setSectionDraft({ ...sectionDraft, ctaText: e.target.value })}
                  />
                </div>
                <div>
                  <label className="t-micro" style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.66rem' }}>Image URL</label>
                  <input
                    className="got-input"
                    value={sectionDraft.imageUrl || ''}
                    onChange={(e) => setSectionDraft({ ...sectionDraft, imageUrl: e.target.value })}
                  />
                </div>
              </div>

              {sectionDraft.key === 'pronight' && (
                <div className="grid-2" style={{ gap: '1rem', padding: '1rem', background: 'rgba(139,30,30,0.16)', borderRadius: '6px' }}>
                  <div>
                    <label className="t-micro" style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.66rem' }}>Headliner Artist Name</label>
                    <input
                      className="got-input"
                      value={sectionDraft.metadata?.artistName || ''}
                      onChange={(e) =>
                        setSectionDraft({
                          ...sectionDraft,
                          metadata: { ...sectionDraft.metadata, artistName: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', paddingTop: '1.3rem' }}>
                    <input
                      id="revealToggle"
                      type="checkbox"
                      checked={Boolean(sectionDraft.metadata?.revealed)}
                      onChange={(e) =>
                        setSectionDraft({
                          ...sectionDraft,
                          metadata: { ...sectionDraft.metadata, revealed: e.target.checked },
                        })
                      }
                    />
                    <label htmlFor="revealToggle" style={{ fontFamily: 'var(--font-ui)', fontSize: '0.9rem' }}>
                      Reveal Headliner Publicly
                    </label>
                  </div>
                </div>
              )}

              <button type="submit" className="btn-valyrian">Save & Sync Cache</button>
            </form>
          </div>
        )}

        {/* TAB 2: MEDIA */}
        {tab === 'media' && (
          <div className="got-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <h2 className="t-h3">Citadel Media Vault</h2>
                <p className="t-body" style={{ fontSize: '0.95rem' }}>Upload banners, Throne artwork, or event posters (max 5 MB).</p>
              </div>
              <label className="btn-valyrian" style={{ cursor: 'pointer' }}>
                Upload Image
                <input type="file" accept="image/*" hidden onChange={handleUpload} />
              </label>
            </div>

            <div className="grid-3">
              {mediaList.map((m) => (
                <div key={m.filename} style={{ background: 'rgba(7,7,9,0.8)', border: '1px solid var(--gold-dim)', borderRadius: '6px', overflow: 'hidden' }}>
                  <img src={m.url} alt={m.filename} style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
                  <div style={{ padding: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontFamily: 'var(--font-ui)', fontSize: '0.78rem', color: 'var(--ash)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {m.url}
                    </span>
                    <button
                      type="button"
                      className="btn-obsidian"
                      style={{ padding: '0.35rem 0.6rem', fontSize: '0.68rem' }}
                      onClick={() => {
                        navigator.clipboard.writeText(m.url);
                        notify(`Copied ${m.url}`);
                      }}
                    >
                      Copy
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: EVENTS & HOUSES */}
        {tab === 'events' && (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <form onSubmit={handleCreateEvent} className="got-card" style={{ display: 'grid', gap: '1rem' }}>
              <h2 className="t-h3">Create New Event</h2>
              <div className="grid-3" style={{ gap: '1rem' }}>
                <select className="got-select" value={newEvent.house} onChange={(e) => setNewEvent({ ...newEvent, house: e.target.value })}>
                  {houses.map((h) => (
                    <option key={h._id} value={h._id}>{h.name}</option>
                  ))}
                </select>
                <input className="got-input" required placeholder="Event Title" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} />
                <input className="got-input" placeholder="Prize Pool (e.g. â‚¹30,000)" value={newEvent.prizePool} onChange={(e) => setNewEvent({ ...newEvent, prizePool: e.target.value })} />
              </div>
              <div className="grid-3" style={{ gap: '1rem' }}>
                <input className="got-input" placeholder="Day (e.g. Day Two)" value={newEvent.day} onChange={(e) => setNewEvent({ ...newEvent, day: e.target.value })} />
                <input className="got-input" placeholder="Time" value={newEvent.time} onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })} />
                <input className="got-input" placeholder="Venue" value={newEvent.venue} onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })} />
              </div>
              <textarea className="got-textarea" rows={2} placeholder="Description" value={newEvent.description} onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })} />
              <button type="submit" className="btn-valyrian" style={{ justifySelf: 'start' }}>Add Event</button>
            </form>

            <div className="got-card" style={{ display: 'grid', gap: '0.85rem' }}>
              <h2 className="t-h3">All Events ({events.length})</h2>
              {events.map((ev) => (
                <div key={ev._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', padding: '0.9rem', background: 'rgba(7,7,9,0.75)', border: '1px solid var(--gold-dim)', borderRadius: '6px' }}>
                  <div>
                    <p className="t-micro" style={{ fontSize: '0.66rem' }}>{ev.house?.name} â€¢ {ev.day} â€¢ {ev.time}</p>
                    <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>{ev.title}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <select className="got-select" style={{ width: 'auto', padding: '0.4rem 0.7rem' }} value={ev.status} onChange={(e) => handleEventStatus(ev, e.target.value)}>
                      <option value="upcoming">upcoming</option>
                      <option value="live">live</option>
                      <option value="completed">completed</option>
                    </select>
                    <button type="button" onClick={() => handleDeleteEvent(ev._id)} className="btn-obsidian" style={{ padding: '0.45rem 0.7rem' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: RAVEN DISPATCH UPDATES */}
        {tab === 'updates' && (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <form onSubmit={handleCreateAnnouncement} className="got-card" style={{ display: 'grid', gap: '1rem' }}>
              <h2 className="t-h3">Broadcast Raven Dispatch</h2>
              <div className="grid-2" style={{ gap: '1rem' }}>
                <input className="got-input" required placeholder="Headline" value={newAnnouncement.title} onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })} />
                <select className="got-select" value={newAnnouncement.type} onChange={(e) => setNewAnnouncement({ ...newAnnouncement, type: e.target.value })}>
                  <option value="update">Event Update</option>
                  <option value="alert">Urgent Alert</option>
                  <option value="reveal">Artist Reveal</option>
                </select>
              </div>
              <textarea className="got-textarea" required rows={2} placeholder="Dispatch message..." value={newAnnouncement.message} onChange={(e) => setNewAnnouncement({ ...newAnnouncement, message: e.target.value })} />
              <button type="submit" className="btn-valyrian" style={{ justifySelf: 'start' }}>Publish Update</button>
            </form>

            <div className="got-card" style={{ display: 'grid', gap: '0.85rem' }}>
              <h2 className="t-h3">Active Dispatches</h2>
              {announcements.map((a) => (
                <div key={a._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', padding: '0.9rem', background: 'rgba(7,7,9,0.75)', border: '1px solid var(--gold-dim)', borderRadius: '6px' }}>
                  <div>
                    <span className="wax-seal" style={{ marginBottom: '0.35rem' }}>{a.type}</span>
                    <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>{a.title}</p>
                    <p className="t-body" style={{ fontSize: '0.92rem' }}>{a.message}</p>
                  </div>
                  <button type="button" onClick={() => handleDeleteAnnouncement(a._id)} className="btn-obsidian" style={{ padding: '0.45rem 0.7rem' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: REGISTRATIONS */}
        {tab === 'registrations' && (
          <div className="got-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
              <h2 className="t-h3">Pledge Your Sword Submissions ({registrations.length})</h2>
              <button type="button" onClick={exportCsv} className="btn-valyrian" style={{ padding: '0.55rem 1rem', fontSize: '0.75rem' }}>
                <Download size={14} /> Export CSV
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-ui)', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--gold-dim)', textAlign: 'left', color: 'var(--gold)' }}>
                    <th style={{ padding: '0.65rem' }}>Name</th>
                    <th style={{ padding: '0.65rem' }}>Email</th>
                    <th style={{ padding: '0.65rem' }}>Phone</th>
                    <th style={{ padding: '0.65rem' }}>House</th>
                    <th style={{ padding: '0.65rem' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.map((r) => (
                    <tr key={r._id} style={{ borderBottom: '1px solid rgba(201,162,39,0.12)' }}>
                      <td style={{ padding: '0.65rem' }}>{r.name}</td>
                      <td style={{ padding: '0.65rem' }}>{r.email}</td>
                      <td style={{ padding: '0.65rem' }}>{r.phone}</td>
                      <td style={{ padding: '0.65rem' }}>{r.housePreference}</td>
                      <td style={{ padding: '0.65rem' }}>
                        <select
                          className="got-select"
                          style={{ width: 'auto', padding: '0.3rem 0.5rem' }}
                          value={r.status}
                          onChange={async (e) => {
                            await adminApi.updateRegistrationStatus(r._id, e.target.value);
                            notify('Status updated');
                            loadAll();
                          }}
                        >
                          <option value="pending">pending</option>
                          <option value="confirmed">confirmed</option>
                          <option value="checked-in">checked-in</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

