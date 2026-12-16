import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { propertyProvider } from './services/propertyProvider.js';
import {
  generalApiLimiter,
  authLimiter,
  inquiryLimiter,
  geocodeLimiter
} from './middleware/rateLimiter.js';

import authRoutes from './routes/authRoutes.js';
import propertyRoutes from './routes/propertyRoutes.js';
import favoriteRoutes from './routes/favoriteRoutes.js';
import inquiryRoutes from './routes/inquiryRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import geocodeRoutes from './routes/geocodeRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// 1. Enhanced Security Headers with strict Content-Security-Policy
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://unpkg.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: [
          "'self'",
          'data:',
          'blob:',
          'https://*.tile.openstreetmap.org',
          'https://images.unsplash.com',
          'https://res.cloudinary.com'
        ],
        connectSrc: [
          "'self'",
          'https://nominatim.openstreetmap.org',
          'https://*.tile.openstreetmap.org'
        ],
        frameAncestors: ["'none'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: env.NODE_ENV === 'production' ? [] : null
      }
    },
    hsts:
      env.NODE_ENV === 'production'
        ? {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true
          }
        : false,
    frameguard: { action: 'deny' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    xContentTypeOptions: true
  })
);

// Permissions-Policy header
app.use((req, res, next) => {
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(self), payment=()'
  );
  next();
});

// Block access to dotfiles and sensitive config paths
app.use((req, res, next) => {
  if (/\/\.|(\.env|\.git|\.config|\.bak|\.sql|\.yaml|\.yml)/i.test(req.path)) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'ACCESS_DENIED',
        message: 'Access to hidden or configuration files is forbidden'
      }
    });
  }
  next();
});

// 2. Strict CORS Configuration with Credential Protection
const allowedOrigins = [
  env.CLIENT_ORIGIN,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000'
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, server-to-server)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        if (env.NODE_ENV === 'production') {
          callback(new Error(`CORS policy: Origin '${origin}' is not authorized.`));
        } else {
          // In development allow with logged warning
          callback(null, true);
        }
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  })
);

app.use(cookieParser());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

if (env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// 3. Static Uploads with directory listing disabled and nosniff header
const uploadsPath = path.resolve(__dirname, '../public/uploads');
app.use(
  '/uploads',
  express.static(uploadsPath, {
    dotfiles: 'ignore',
    index: false,
    fallthrough: false,
    setHeaders: (res) => {
      res.set('X-Content-Type-Options', 'nosniff');
    }
  })
);

// 4. Rate Limiting Middleware
app.use('/api', generalApiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/inquiries', inquiryLimiter);
app.use('/api/geocode', geocodeLimiter);

// System Health endpoint
app.get('/api/health', async (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus = dbState === 1 ? 'connected' : dbState === 2 ? 'connecting' : 'disconnected';
  const providerStatus = await propertyProvider.healthCheck();

  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    database: {
      status: dbStatus,
      name: mongoose.connection.name || 'rentogo'
    },
    externalProvider: providerStatus
  });
});

// 5. Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/geocode', geocodeRoutes);

// Handle unknown API routes
app.all('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `API endpoint '${req.method} ${req.originalUrl}' does not exist.`
    }
  });
});

// Centralized error handling
app.use(errorHandler);

export default app;
