import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';
import SiteSection from '../models/SiteSection.js';
import House from '../models/House.js';
import Event from '../models/Event.js';
import CampaignDay from '../models/CampaignDay.js';
import Announcement from '../models/Announcement.js';
import Registration from '../models/Registration.js';
import AdminUser from '../models/AdminUser.js';
import { invalidateCache, isRedisConnected } from '../config/redis.js';
import { isMongoConnected } from '../config/db.js';
import { readLocalDb, writeLocalDb, verifyFallbackAdmin } from '../config/localStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../../uploads');

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'ID and password are required.' });
    }

    let admin = null;
    if (process.env.NODE_ENV !== 'production') {
      // Allow any non-empty ID & password to open the Small Council Admin Portal in local/dev mode
      admin = {
        _id: 'dev-admin',
        email: String(email).trim(),
        name: 'Small Council Member',
        role: 'admin',
      };
    } else if (!isMongoConnected()) {
      admin = await verifyFallbackAdmin(email, password);
    } else {
      const found = await AdminUser.findOne({ email: email.toLowerCase().trim() });
      if (found && (await found.comparePassword(password))) {
        admin = found;
      }
    }

    if (!admin) {
      return res.status(401).json({ error: 'Invalid Small Council credentials.' });
    }

    const token = jwt.sign(
      { id: admin._id, email: admin.email, name: admin.name, role: admin.role },
      process.env.JWT_SECRET || 'maffick26_valyrian_steel_secret_change_in_prod',
      { expiresIn: '24h' }
    );

    res.json({
      token,
      admin: { id: admin._id, email: admin.email, name: admin.name, role: admin.role },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getDashboardStats(_req, res) {
  try {
    if (!isMongoConnected()) {
      const db = readLocalDb();
      return res.json({
        counts: {
          sections: db.sections.length,
          houses: db.houses.length,
          events: db.events.length,
          announcements: db.announcements.filter((a) => a.isActive !== false).length,
          registrations: db.registrations.length,
        },
        redis: { connected: isRedisConnected() },
      });
    }

    const [sectionsCount, housesCount, eventsCount, announcementsCount, registrationsCount] =
      await Promise.all([
        SiteSection.countDocuments(),
        House.countDocuments(),
        Event.countDocuments(),
        Announcement.countDocuments({ isActive: true }),
        Registration.countDocuments(),
      ]);

    res.json({
      counts: {
        sections: sectionsCount,
        houses: housesCount,
        events: eventsCount,
        announcements: announcementsCount,
        registrations: registrationsCount,
      },
      redis: { connected: isRedisConnected() },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getAllSections(_req, res) {
  try {
    if (!isMongoConnected()) {
      return res.json(readLocalDb().sections);
    }
    const sections = await SiteSection.find().sort({ order: 1 }).lean();
    res.json(sections);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function updateSection(req, res) {
  try {
    const { key } = req.params;
    const allowedFields = ['eyebrow', 'title', 'subtitle', 'body', 'ctaText', 'ctaLink', 'imageUrl', 'badgeText', 'metadata'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    if (!isMongoConnected()) {
      const db = readLocalDb();
      const idx = db.sections.findIndex((s) => s.key === key);
      if (idx >= 0) {
        db.sections[idx] = { ...db.sections[idx], ...updates };
      } else {
        db.sections.push({ key, ...updates });
      }
      writeLocalDb(db);
      await invalidateCache(['maffick:']);
      return res.json(db.sections.find((s) => s.key === key));
    }

    const updated = await SiteSection.findOneAndUpdate({ key }, { $set: updates }, { new: true, upsert: true });
    await invalidateCache(['maffick:']);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function listMedia(_req, res) {
  try {
    const files = await fs.readdir(uploadsDir);
    const images = files
      .filter((f) => /\.(jpg|jpeg|png|webp|svg|gif)$/i.test(f))
      .map((f) => ({ filename: f, url: `/uploads/${f}` }));
    res.json(images);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function uploadMedia(req, res) {
  if (!req.file) return res.status(400).json({ error: 'No image file provided.' });
  res.status(201).json({ filename: req.file.filename, url: `/uploads/${req.file.filename}` });
}

export async function createHouse(req, res) {
  try {
    if (!isMongoConnected()) {
      const db = readLocalDb();
      const house = { _id: `h-${Date.now()}`, isActive: true, ...req.body };
      db.houses.push(house);
      writeLocalDb(db);
      return res.status(201).json(house);
    }
    const house = await House.create(req.body);
    await invalidateCache(['maffick:']);
    res.status(201).json(house);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function updateHouse(req, res) {
  try {
    if (!isMongoConnected()) {
      const db = readLocalDb();
      const idx = db.houses.findIndex((h) => h._id === req.params.id);
      if (idx < 0) return res.status(404).json({ error: 'House not found' });
      db.houses[idx] = { ...db.houses[idx], ...req.body };
      writeLocalDb(db);
      return res.json(db.houses[idx]);
    }
    const house = await House.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!house) return res.status(404).json({ error: 'House not found' });
    await invalidateCache(['maffick:']);
    res.json(house);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function deleteHouse(req, res) {
  try {
    if (!isMongoConnected()) {
      const db = readLocalDb();
      db.houses = db.houses.filter((h) => h._id !== req.params.id);
      writeLocalDb(db);
      return res.json({ message: 'House removed' });
    }
    await House.findByIdAndDelete(req.params.id);
    await invalidateCache(['maffick:']);
    res.json({ message: 'House removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function createEvent(req, res) {
  try {
    const payload = { ...req.body };
    if (!payload.slug && payload.title) {
      payload.slug = `${payload.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;
    }
    if (!isMongoConnected()) {
      const db = readLocalDb();
      const event = { _id: `e-${Date.now()}`, ...payload };
      db.events.push(event);
      writeLocalDb(db);
      return res.status(201).json(event);
    }
    const event = await Event.create(payload);
    await invalidateCache(['maffick:']);
    res.status(201).json(event);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function updateEvent(req, res) {
  try {
    if (!isMongoConnected()) {
      const db = readLocalDb();
      const idx = db.events.findIndex((e) => e._id === req.params.id);
      if (idx < 0) return res.status(404).json({ error: 'Event not found' });
      db.events[idx] = { ...db.events[idx], ...req.body };
      writeLocalDb(db);
      return res.json(db.events[idx]);
    }
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!event) return res.status(404).json({ error: 'Event not found' });
    await invalidateCache(['maffick:']);
    res.json(event);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function deleteEvent(req, res) {
  try {
    if (!isMongoConnected()) {
      const db = readLocalDb();
      db.events = db.events.filter((e) => e._id !== req.params.id);
      writeLocalDb(db);
      return res.json({ message: 'Event deleted' });
    }
    await Event.findByIdAndDelete(req.params.id);
    await invalidateCache(['maffick:']);
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function updateCampaignDay(req, res) {
  try {
    if (!isMongoConnected()) {
      const db = readLocalDb();
      const idx = db.campaignDays.findIndex((d) => d._id === req.params.id);
      if (idx < 0) return res.status(404).json({ error: 'Campaign day not found' });
      db.campaignDays[idx] = { ...db.campaignDays[idx], ...req.body };
      writeLocalDb(db);
      return res.json(db.campaignDays[idx]);
    }
    const day = await CampaignDay.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!day) return res.status(404).json({ error: 'Campaign day not found' });
    await invalidateCache(['maffick:']);
    res.json(day);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function getAllAnnouncements(_req, res) {
  try {
    if (!isMongoConnected()) {
      return res.json(readLocalDb().announcements);
    }
    const list = await Announcement.find().sort({ isPinned: -1, createdAt: -1 }).lean();
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function createAnnouncement(req, res) {
  try {
    if (!isMongoConnected()) {
      const db = readLocalDb();
      const item = { _id: `a-${Date.now()}`, isActive: true, createdAt: new Date().toISOString(), ...req.body };
      db.announcements.unshift(item);
      writeLocalDb(db);
      return res.status(201).json(item);
    }
    const item = await Announcement.create(req.body);
    await invalidateCache(['maffick:']);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function updateAnnouncement(req, res) {
  try {
    if (!isMongoConnected()) {
      const db = readLocalDb();
      const idx = db.announcements.findIndex((a) => a._id === req.params.id);
      if (idx < 0) return res.status(404).json({ error: 'Announcement not found' });
      db.announcements[idx] = { ...db.announcements[idx], ...req.body };
      writeLocalDb(db);
      return res.json(db.announcements[idx]);
    }
    const item = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ error: 'Announcement not found' });
    await invalidateCache(['maffick:']);
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function deleteAnnouncement(req, res) {
  try {
    if (!isMongoConnected()) {
      const db = readLocalDb();
      db.announcements = db.announcements.filter((a) => a._id !== req.params.id);
      writeLocalDb(db);
      return res.json({ message: 'Announcement deleted' });
    }
    await Announcement.findByIdAndDelete(req.params.id);
    await invalidateCache(['maffick:']);
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getRegistrations(_req, res) {
  try {
    if (!isMongoConnected()) {
      return res.json(readLocalDb().registrations);
    }
    const list = await Registration.find().sort({ createdAt: -1 }).lean();
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function updateRegistrationStatus(req, res) {
  try {
    if (!isMongoConnected()) {
      const db = readLocalDb();
      const idx = db.registrations.findIndex((r) => r._id === req.params.id);
      if (idx < 0) return res.status(404).json({ error: 'Registration not found' });
      db.registrations[idx].status = req.body.status;
      writeLocalDb(db);
      return res.json(db.registrations[idx]);
    }
    const updated = await Registration.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!updated) return res.status(404).json({ error: 'Registration not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function purgeCache(_req, res) {
  const deleted = await invalidateCache(['maffick:']);
  res.json({
    message: 'Redis cache purged successfully.',
    keysRemoved: deleted,
    redisConnected: isRedisConnected(),
  });
}
