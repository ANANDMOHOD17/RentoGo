import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from root or server
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '5000', 10),
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  MONGODB_URI: process.env.MONGODB_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || 'rentogo-development-super-secret-key-change-in-prod-2026',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  COOKIE_SECURE: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
  COOKIE_SAMESITE: process.env.COOKIE_SAMESITE || 'lax',

  // Geocoding
  GEOCODING_PROVIDER: process.env.GEOCODING_PROVIDER || 'nominatim',
  GEOCODING_API_KEY: process.env.GEOCODING_API_KEY || '',
  GEOCODING_USER_AGENT: process.env.GEOCODING_USER_AGENT || 'RentogoRentalPlatform/1.0 (contact@rentogo.in)',

  // External property provider (modular adapter, disabled by default per PRD)
  PROPERTY_PROVIDER_NAME: process.env.PROPERTY_PROVIDER_NAME || '',
  PROPERTY_PROVIDER_API_KEY: process.env.PROPERTY_PROVIDER_API_KEY || '',
  PROPERTY_PROVIDER_BASE_URL: process.env.PROPERTY_PROVIDER_BASE_URL || '',

  // Cloudinary (optional for uploads)
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',

  // Admin seed credentials
  ADMIN_SEED_EMAIL: process.env.ADMIN_SEED_EMAIL || 'admin@rentogo.in',
  ADMIN_SEED_PASSWORD: process.env.ADMIN_SEED_PASSWORD || 'Admin@Rentogo2026'
};
