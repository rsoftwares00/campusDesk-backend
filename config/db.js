import mongoose from 'mongoose';
import { env } from './env.js';

let mongoConnected = false;

export function isMongoConnected() {
  return mongoConnected && mongoose.connection.readyState === 1;
}

export async function connectDB() {
  if (!env.MONGODB_URI) {
    console.log('[DB] MONGODB_URI not configured; running with server-side in-memory store.');
    mongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    mongoConnected = true;
    console.log(`[DB] MongoDB connected: ${mongoose.connection.host}`);
    return true;
  } catch (err) {
    console.warn('[DB] MongoDB connection failed; falling back to server-side in-memory store:', err.message);
    mongoConnected = false;
    return false;
  }
}
