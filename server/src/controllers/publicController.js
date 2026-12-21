import SiteSection from '../models/SiteSection.js';
import House from '../models/House.js';
import Event from '../models/Event.js';
import CampaignDay from '../models/CampaignDay.js';
import Announcement from '../models/Announcement.js';
import Registration from '../models/Registration.js';
import { isMongoConnected } from '../config/db.js';
import { readLocalDb, writeLocalDb } from '../config/localStore.js';

export async function getSiteBundle(_req, res) {
  try {
    if (!isMongoConnected()) {
      const db = readLocalDb();
      const housesById = Object.fromEntries(db.houses.map((h) => [h._id, h]));
      const events = db.events.map((e) => ({ ...e, house: housesById[e.house] || e.house }));
      const sections = Object.fromEntries(db.sections.map((s) => [s.key, s]));
      return res.json({
        sections,
        sectionsList: db.sections,
        houses: db.houses.filter((h) => h.isActive !== false),
        events,
        campaignDays: db.campaignDays,
        announcements: db.announcements.filter((a) => a.isActive !== false),
      });
    }

    const [sectionsList, houses, events, campaignDays, announcements] = await Promise.all([
      SiteSection.find().sort({ order: 1 }).lean(),
      House.find({ isActive: true }).sort({ order: 1 }).lean(),
      Event.find().populate('house', 'name slug accentColor sigilName').sort({ isFeatured: -1, createdAt: 1 }).lean(),
      CampaignDay.find().sort({ dayNumber: 1 }).lean(),
      Announcement.find({ isActive: true }).sort({ isPinned: -1, createdAt: -1 }).lean(),
    ]);

    const sections = Object.fromEntries(sectionsList.map((s) => [s.key, s]));
    res.json({ sections, sectionsList, houses, events, campaignDays, announcements });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load realm data', details: err.message });
  }
}

export async function getHouses(_req, res) {
  try {
    if (!isMongoConnected()) {
      const db = readLocalDb();
      return res.json(db.houses.filter((h) => h.isActive !== false));
    }
    const houses = await House.find({ isActive: true }).sort({ order: 1 }).lean();
    res.json(houses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getEvents(req, res) {
  try {
    if (!isMongoConnected()) {
      const db = readLocalDb();
      const housesById = Object.fromEntries(db.houses.map((h) => [h._id, h]));
      let list = db.events.map((e) => ({ ...e, house: housesById[e.house] || e.house }));
      if (req.query.status) list = list.filter((e) => e.status === req.query.status);
      return res.json(list);
    }
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.houseSlug) {
      const house = await House.findOne({ slug: req.query.houseSlug }).lean();
      if (house) filter.house = house._id;
    }
    const events = await Event.find(filter)
      .populate('house', 'name slug accentColor sigilName')
      .sort({ isFeatured: -1, createdAt: 1 })
      .lean();
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getSchedule(_req, res) {
  try {
    if (!isMongoConnected()) {
      return res.json(readLocalDb().campaignDays);
    }
    const days = await CampaignDay.find().sort({ dayNumber: 1 }).lean();
    res.json(days);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getAnnouncements(_req, res) {
  try {
    if (!isMongoConnected()) {
      return res.json(readLocalDb().announcements.filter((a) => a.isActive !== false));
    }
    const items = await Announcement.find({ isActive: true }).sort({ isPinned: -1, createdAt: -1 }).lean();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function createRegistration(req, res) {
  try {
    const { name, email, phone, college, housePreference, notes } = req.body;
    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'Name, email, and phone are required to pledge your sword.' });
    }
    if (!isMongoConnected()) {
      const db = readLocalDb();
      const registration = {
        _id: `reg-${Date.now()}`,
        name,
        email,
        phone,
        college: college || 'MANIT Bhopal',
        housePreference: housePreference || 'Undecided',
        notes: notes || '',
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      db.registrations.unshift(registration);
      writeLocalDb(db);
      return res.status(201).json({
        message: 'Your raven has reached the Citadel. Allegiance recorded!',
        registration,
      });
    }

    const registration = await Registration.create({
      name,
      email,
      phone,
      college: college || 'MANIT Bhopal',
      housePreference: housePreference || 'Undecided',
      notes: notes || '',
    });
    res.status(201).json({
      message: 'Your raven has reached the Citadel. Allegiance recorded!',
      registration,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit registration', details: err.message });
  }
}
