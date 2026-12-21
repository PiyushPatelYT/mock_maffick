import mongoose from 'mongoose';

let mongoConnected = false;

/**
 * Connects to MongoDB using MONGO_URI.
 * In development, if no local MongoDB is reachable, falls back to local JSON store
 * so the app and Admin Portal can still run on localhost.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/maffick26';
  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    mongoConnected = true;
    console.log(`[MongoDB] Connected: ${mongoose.connection.host}`);
  } catch (err) {
    mongoConnected = false;
    if (process.env.NODE_ENV === 'production') {
      throw err;
    }
    console.warn(`[MongoDB] Not reachable (${err.message}). Running with local JSON store fallback.`);
  }
}

export function isMongoConnected() {
  return mongoConnected && mongoose.connection.readyState === 1;
}
