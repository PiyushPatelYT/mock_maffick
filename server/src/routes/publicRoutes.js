import { Router } from 'express';
import { cacheMiddleware } from '../middleware/cache.js';
import {
  getSiteBundle,
  getHouses,
  getEvents,
  getSchedule,
  getAnnouncements,
  createRegistration,
} from '../controllers/publicController.js';

const router = Router();

router.get('/site-bundle', cacheMiddleware('maffick:public', 300), getSiteBundle);
router.get('/houses', cacheMiddleware('maffick:public', 300), getHouses);
router.get('/events', cacheMiddleware('maffick:public', 180), getEvents);
router.get('/schedule', cacheMiddleware('maffick:public', 300), getSchedule);
router.get('/announcements', cacheMiddleware('maffick:public', 120), getAnnouncements);
router.post('/register', createRegistration);

export default router;
