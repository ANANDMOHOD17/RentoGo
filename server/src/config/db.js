import mongoose from 'mongoose';
import { env } from './env.js';

let mongodInstance = null;

export const connectDB = async () => {
  try {
    let uri = env.MONGODB_URI;

    if (!uri) {
      console.log('ℹ️ No MONGODB_URI provided in environment. Initializing MongoMemoryServer for development...');
      try {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        mongodInstance = await MongoMemoryServer.create({
          binary: {
            version: '4.4.29',
            downloadDir: process.env.USERPROFILE + '/.cache/mongodb-binaries'
          },
          instance: {
            dbName: 'rentogo'
          }
        });
        uri = mongodInstance.getUri();
        console.log(`✅ In-Memory MongoDB started at: ${uri}`);
      } catch (memErr) {
        console.warn('⚠️ Could not start MongoMemoryServer, attempting localhost fallback:', memErr.message);
        uri = 'mongodb://127.0.0.1:27017/rentogo';
      }
    }

    mongoose.set('strictQuery', false);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: true
    });

    console.log(`✅ MongoDB Connected successfully: ${mongoose.connection.host}/${mongoose.connection.name}`);
    return mongoose.connection;
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    return null;
  }
};

export const disconnectDB = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    if (mongodInstance) {
      await mongodInstance.stop();
      mongodInstance = null;
    }
    console.log('MongoDB disconnected gracefully.');
  } catch (err) {
    console.error('Error during MongoDB disconnect:', err.message);
  }
};
