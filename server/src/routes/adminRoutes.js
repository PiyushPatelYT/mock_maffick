import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import {
  login,
  getDashboardStats,
  getAllSections,
  updateSection,
  listMedia,
  uploadMedia,
  createHouse,
  updateHouse,
  deleteHouse,
  createEvent,
  updateEvent,
  deleteEvent,
  updateCampaignDay,
  getAllAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  getRegistrations,
  updateRegistrationStatus,
  purgeCache,
} from '../controllers/adminController.js';

const router = Router();

router.post('/login', login);

// Protected Small Council routes
router.use(requireAdmin);

router.get('/stats', getDashboardStats);
router.post('/cache/purge', purgeCache);

router.get('/sections', getAllSections);
router.put('/sections/:key', updateSection);

router.get('/media', listMedia);
router.post('/media/upload', uploadImage.single('image'), uploadMedia);

router.post('/houses', createHouse);
router.put('/houses/:id', updateHouse);
router.delete('/houses/:id', deleteHouse);

router.post('/events', createEvent);
router.put('/events/:id', updateEvent);
router.delete('/events/:id', deleteEvent);

router.put('/schedule/:id', updateCampaignDay);

router.get('/announcements', getAllAnnouncements);
router.post('/announcements', createAnnouncement);
router.put('/announcements/:id', updateAnnouncement);
router.delete('/announcements/:id', deleteAnnouncement);

router.get('/registrations', getRegistrations);
router.patch('/registrations/:id', updateRegistrationStatus);

export default router;
