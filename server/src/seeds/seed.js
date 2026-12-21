import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { initRedis, invalidateCache } from '../config/redis.js';
import { ensureSeedData } from './seedData.js';

async function run() {
  try {
    await connectDB();
    initRedis();
    const force = process.argv.includes('--force');
    await ensureSeedData({ force });
    await invalidateCache(['maffick:']);
    console.log(`[Seed] Completed successfully (force=${force}).`);
  } catch (err) {
    console.error('[Seed] Failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
}

run();
