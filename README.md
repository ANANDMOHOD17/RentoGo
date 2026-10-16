# Rentogo — Rental Discovery Platform (Maharashtra, India)

> *"Find Your Space. Feel at Home."*

Rentogo is a modern, responsive, full-stack rental property discovery platform built specifically for Maharashtra, India (launching across **Nagpur, Pune, Mumbai / MMR, Thane, Nashik, and Chhatrapati Sambhajinagar**).

Built strictly according to the **Rentogo Product Requirements Document (PRD v1.0)**, the platform prioritizes **authentic property coordinates**, transparent source and verification labeling, honest empty states, and map-first discovery.

---

## 🌟 Core Features & Highlights

- **Interactive Map-First Discovery (Leaflet / OpenStreetMap)**:
  - Pins rendered strictly from stored, genuine geographic coordinates (`[longitude, latitude]`).
  - Interactive price pills on map markers (e.g. `₹28k`, `₹42k`, `₹95k`).
  - Viewport-based geographic bounding box querying (`GET /api/properties?bbox=west,south,east,north`) via the floating **"Search this area"** control.
  - Bidirectional card ↔ marker synchronization: hovering/selecting cards highlights markers and vice-versa.
  - Split-screen desktop layout with collapsible/resizable map panel and mobile **Map / List view toggle**.
- **Location Geocoding Proxy**:
  - Secure backend proxy at `GET /api/geocode?q=` with debouncing, 24-hour caching, Nominatim compliance, India restriction (`countrycodes=in`), Maharashtra bias, and preset fallbacks.
- **Authentic Data & Honest Source Labeling**:
  - Every listing is accurately labeled: `"Owner listing"`, `"Agent listing"`, or `"Imported"`.
  - Strict verification badge system (`"Verified"` vs `"Unverified"`) governed by staff moderation.
  - Zero fabricated data or invented reviews.
- **Interactive Property Submission & Pin Placement**:
  - Owners and agents can list properties with full specifications and amenities.
  - Interactive draggable Leaflet map marker allows owners to verify and adjust their property's exact coordinates before submission.
  - New submissions enter a `pending` state requiring moderation approval before public display.
- **Staff Moderation & Dataset Import Tools**:
  - Dedicated `/admin` dashboard for staff.
  - Moderation queue: One-click Approve, Reject with mandatory reason feedback, and Verification/Featured toggles.
  - Licensed dataset import engine (JSON/CSV) with mandatory `licenseNote` and row-level validation reports.
  - Complete audit log tracking administrative actions.
- **Inquiry & Visit Scheduling System**:
  - Direct message submission or in-person visit scheduling with preferred date picker.
  - Owner inbox with status tracking (`new`, `read`, `replied`).
  - Owner phone/email displayed only when explicitly authorized (`showPhone` / `showEmail`).
- **Persistent Favorites**:
  - Saved in browser `localStorage` for guests, stored in MongoDB for registered users.
  - Automatic synchronization and merge of guest favorites upon logging in.
- **Modern Responsive Design System**:
  - Editorial real estate aesthetic: warm ivory (`#FAF7F2`), deep charcoal (`#19212D`), forest teal primary (`#0F766E`), and warm amber highlights (`#D97706`).
  - Persistent Light / Dark mode toggle.
  - Native INR (`₹`) formatting formatted with `Intl.NumberFormat('en-IN')`.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, React Router 6, Leaflet, Lucide React, Axios, Vanilla CSS Design System |
| **Backend** | Node.js (v20+), Express.js, Mongoose 8, Zod, JWT, bcryptjs, Helmet, CORS, Cookie-Parser, Multer |
| **Database** | MongoDB with Mongoose (GeoJSON `Point`, `2dsphere` index, compound & text indexes) |
| **Maps & Geo** | Leaflet + OpenStreetMap tiles, Nominatim geocoding proxy with server-side caching |
| **Storage** | Local disk image uploads with built-in Cloudinary configuration support |

---

## 📂 Project Structure

```text
RentoGo/
├── client/                     # Vite React Frontend
│   ├── public/
│   │   └── favicon.svg         # Rentogo brand mark
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── Navbar.jsx      # Responsive header with theme & auth menus
│   │   │   ├── Footer.jsx      # Navigation, attribution & DPDP compliance
│   │   │   ├── PropertyCard.jsx# Rental card with INR format & badges
│   │   │   ├── PropertyMap.jsx # Interactive Leaflet map with price pills & bbox
│   │   │   ├── FilterBar.jsx   # Search with geocode autocomplete & chips
│   │   │   ├── LoadingSkeleton.jsx # Shimmer skeletons
│   │   │   ├── EmptyState.jsx  # Honest empty states with reset filters
│   │   │   └── ProtectedRoute.jsx # Auth & role route guard
│   │   ├── context/            # Global State
│   │   │   ├── AuthContext.jsx # User session & role management
│   │   │   ├── ThemeContext.jsx# Light / Dark theme persistence
│   │   │   └── FavoritesContext.jsx # Guest & user favorites sync
│   │   ├── hooks/              # Custom hooks (useDebounce, useGeolocation)
│   │   ├── pages/              # Main application views
│   │   │   ├── Home.jsx        # Landing page with hero search panel
│   │   │   ├── Properties.jsx  # Split search & discovery with map
│   │   │   ├── PropertyDetail.jsx # Gallery, specs, mini map, inquiry form
│   │   │   ├── AddProperty.jsx # Submission form with draggable pin map
│   │   │   ├── Favorites.jsx   # Saved properties
│   │   │   ├── Dashboard.jsx   # My listings, received & sent inquiries
│   │   │   ├── AdminDashboard.jsx # Moderation queue, dataset import, audit log
│   │   │   ├── Login.jsx       # Auth sign in with demo accounts quick-fill
│   │   │   ├── Register.jsx    # Registration with role selection
│   │   │   └── NotFound.jsx    # Custom 404 page
│   │   ├── services/
│   │   │   └── api.js          # Axios client with credentials & interceptors
│   │   ├── styles/             # Vanilla CSS design system
│   │   │   ├── index.css       # Tokens, colors, typography, reset
│   │   │   ├── components.css  # Navbar, footer, property card, filter bar
│   │   │   ├── map.css         # Split discovery layout & leaflet markers
│   │   │   ├── home.css        # Homepage hero & grids
│   │   │   └── pages.css       # Detail, form, dashboard, and admin styles
│   │   ├── App.jsx             # React router route declarations
│   │   └── main.jsx            # Entry point with context providers
│   ├── index.html              # HTML shell with Google Fonts & Leaflet
│   └── package.json
│
├── server/                     # Node.js Express REST API
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js           # MongoDB connection with MongoMemoryServer support
│   │   │   └── env.js          # Environment variable parser
│   │   ├── controllers/        # Express route handlers
│   │   │   ├── authController.js
│   │   │   ├── propertyController.js
│   │   │   ├── favoriteController.js
│   │   │   ├── inquiryController.js
│   │   │   ├── adminController.js
│   │   │   └── geocodeController.js
│   │   ├── middleware/
│   │   │   ├── auth.js         # JWT cookie & bearer verification, role check
│   │   │   └── errorHandler.js # Centralized Zod & Mongoose error handling
│   │   ├── models/             # Mongoose schemas
│   │   │   ├── Property.js     # 2dsphere index, GeoJSON, controlled vocabulary
│   │   │   ├── User.js         # Password hashing & safe projection
│   │   │   ├── Favorite.js     # Compound unique index
│   │   │   ├── Inquiry.js      # Tenant messages & visit requests
│   │   │   ├── ImportBatch.js  # Licensed import batches
│   │   │   └── AuditLog.js     # Staff moderation audit trail
│   │   ├── routes/             # REST API routes
│   │   ├── services/
│   │   │   ├── geocodingService.js # Nominatim proxy with caching & fallbacks
│   │   │   ├── imageService.js # Cloudinary / disk storage uploader
│   │   │   └── propertyProvider.js # Modular external provider adapter (PRD 5.3)
│   │   ├── utils/
│   │   │   ├── seedData.js     # Curated Maharashtra properties & seed script
│   │   │   └── token.js        # JWT generation & cookie utilities
│   │   ├── app.js              # Express app setup & route mounting
│   │   └── server.js           # Server bootstrap & graceful shutdown
│   ├── tests/
│   │   └── api.test.js         # Integration tests for health, auth, search, geo
│   └── package.json
│
├── .env.example                # Example environment configuration
├── .gitignore
├── package.json                # Root package with unified scripts
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or later (v20+ recommended)
- **npm**: v9.0.0 or later
- **MongoDB**: Optional local MongoDB, MongoDB Atlas cluster connection string, or default in-memory instance for development.

### 1. Installation

From the repository root:
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install

# Return to root
cd ..
```

### 2. Environment Configuration

Copy `.env.example` to create your local `.env`:
```bash
cp .env.example .env
```

Key variables:
- `MONGODB_URI`: Leave empty for in-memory development or paste your MongoDB Atlas connection string.
- `PORT`: Default `5000`.
- `CLIENT_ORIGIN`: Default `http://localhost:5173`.
- `JWT_SECRET`: Any secure string for local token signing.

### 3. Run the Development Servers

You can start the backend and frontend concurrently:

**Start Backend API Server (Port 5000):**
```bash
npm run dev:server
# or: cd server && npm run dev
```

**Start Frontend Client (Port 5173):**
```bash
npm run dev:client
# or: cd client && npm run dev
```

Open your browser at **`http://localhost:5173`**.

---

## 🔑 Demo Accounts & Preloaded Seed Data

The server automatically seeds genuine Maharashtra rental listings across Nagpur, Pune, Mumbai, Thane, Nashik, and Chhatrapati Sambhajinagar with exact coordinates.

You can also log in immediately using the one-click demo account buttons on the `/login` page:

| Role | Email | Password | Permissions |
|---|---|---|---|
| **Staff Admin** | `admin@rentogo.in` | `Admin@Rentogo2026` | Moderation queue, approve/reject, dataset import, audit logs |
| **Property Owner** | `rajesh.sharma@example.com` | `Rentogo@123` | Add properties, edit/delete own listings, inquiry inbox |
| **Renter / Seeker** | `tenant@example.com` | `Rentogo@123` | Save favorites, send inquiries, schedule property visits |

---

## 📡 REST API Reference

Base URL: `/api`

### Public Endpoints
- `GET /api/health` — System status, uptime, database connection state, external provider adapter health.
- `GET /api/properties` — Discover properties with filters (`city`, `locality`, `type`, `minRent`, `maxRent`, `bedrooms`, `bathrooms`, `furnishing`, `verified`, `bbox`, `sort`, `page`, `limit`).
- `GET /api/properties/:id` — Property detail by ID (unapproved listings accessible only to owner/admin).
- `GET /api/properties/featured` — Curated featured rentals for homepage.
- `GET /api/properties/city-stats` — Live approved listing counts and minimum starting rent across Maharashtra cities.
- `GET /api/geocode?q=` — Server-side geocoding proxy with caching and Maharashtra bias.
- `POST /api/inquiries` — Submit inquiry or visit request to a property owner.

### Authenticated Endpoints
- `POST /api/auth/register` — Register seeker, owner, or agent.
- `POST /api/auth/login` — Login and receive HTTP-only cookie + bearer token.
- `POST /api/auth/logout` — Clear session cookies.
- `GET /api/auth/me` — Current authenticated user profile.
- `GET /api/properties/mine` — Listings owned by current user.
- `POST /api/properties` — Create a listing (status = `pending`).
- `PATCH /api/properties/:id` — Update own listing.
- `DELETE /api/properties/:id` — Soft-delete own listing.
- `GET /api/favorites` — Current user's saved properties.
- `POST /api/favorites/:propertyId` — Add property to favorites.
- `DELETE /api/favorites/:propertyId` — Remove property from favorites.
- `GET /api/inquiries/mine` — Inquiries sent by current user.
- `GET /api/inquiries/received` — Inquiries received for owned properties.
- `PATCH /api/inquiries/:id` — Update inquiry status (`read`, `replied`).
- `POST /api/uploads` — Upload photos (JPEG, PNG, WebP up to 5MB).

### Admin Endpoints (Role: `admin`)
- `GET /api/admin/properties?status=pending` — Moderation queue.
- `PATCH /api/admin/properties/:id/approve` — Approve listing.
- `PATCH /api/admin/properties/:id/reject` — Reject listing with required feedback.
- `PATCH /api/admin/properties/:id/verify` — Toggle verified badge.
- `PATCH /api/admin/properties/:id/feature` — Toggle featured status.
- `POST /api/admin/import` — Batch import licensed dataset with row validation.
- `GET /api/admin/audit` — Moderation audit logs.

---

## 🗺️ External Provider Strategy (Path B Due Diligence)

Per **PRD Section 5.2**, external rental portal feeds for India were evaluated:
- Mainstream Indian portals (e.g. Magicbricks, 99acres, NoBroker) do not provide public, licensed REST APIs permitting third-party redistribution of photos, prices, and descriptions.
- In strict adherence to our core principle (**No scraping without authorization, no fabricated live feeds**), Rentogo operates on **Path B**:
  1. Direct, authentic owner and agent submissions.
  2. Documented administrative import of authorized, licensed datasets via `POST /api/admin/import` with mandatory `licenseNote`.
  3. A modular adapter (`server/src/services/propertyProvider.js`) is pre-built and ready to plug in should a licensed feed partner be contracted in the future.

---

## 🔒 Security & Privacy

- Passwords hashed using bcrypt with cost factor 12.
- JWT authentication in HTTP-only, SameSite cookies with Bearer token header fallback.
- Server-side input validation on every endpoint via Zod schemas.
- Owner contact details (`phone`, `email`) are **never exposed** in public API responses unless explicitly toggled on by the owner (`showPhone` / `showEmail`).
- Strict CORS allow-list and Helmet security headers.
- Compliance with India's **Digital Personal Data Protection (DPDP) Act 2023** principles: minimal data collection, purpose limitation, and consent-based communications.

---

## 🚢 Deployment Guide

### Frontend (Vercel or Netlify)
1. Set Root Directory to `client`.
2. Build Command: `npm run build`.
3. Output Directory: `dist`.
4. Environment Variables:
   - `VITE_API_BASE_URL`: `https://your-api.onrender.com/api`
   - `VITE_MAP_TILE_URL`: `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`
   - `VITE_MAP_ATTRIBUTION`: `&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors`

### Backend (Render or Railway)
1. Set Root Directory to `server`.
2. Build Command: `npm install`.
3. Start Command: `npm start`.
4. Health Check Path: `/api/health`.
5. Environment Variables:
   - `NODE_ENV`: `production`
   - `PORT`: `5000`
   - `CLIENT_ORIGIN`: `https://your-rentogo-frontend.vercel.app`
   - `MONGODB_URI`: `mongodb+srv://<user>:<password>@cluster0.mongodb.net/rentogo`
   - `JWT_SECRET`: (strong 32+ character random secret)
   - `COOKIE_SECURE`: `true`
   - `COOKIE_SAMESITE`: `none`

---

## 📄 License

Proprietary © Rentogo Technologies. All rights reserved.
OpenStreetMap map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
