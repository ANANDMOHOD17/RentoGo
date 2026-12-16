# External Rental Property Provider Due Diligence (India / Maharashtra)

**Date:** October 2026  
**Platform:** Rentogo  
**Status:** Evaluated — Path B Decision Formally Recorded

---

## 1. Executive Summary

In accordance with PRD Section 5.2, an exhaustive due diligence evaluation of Indian rental property data sources was conducted to evaluate the viability of automated external listing feeds.

The outcome of this research is **Path B**: Rentogo will strictly operate using **genuine owner- and agent-submitted listings** and **authorized, licensed dataset imports**, with a modular, pluggable adapter (`server/src/services/propertyProvider.js`) maintained in the codebase. No unauthorized scraping, reverse-engineering, or data fabrication will be permitted.

---

## 2. Evaluated Portals & Data Providers

### 2.1 Major Consumer Portals (Magicbricks, 99acres, Housing.com, NoBroker)
- **Public API Availability**: None of these consumer portals offer an open or commercial third-party listing redistribution API.
- **Terms of Service**: Explicitly prohibit automated access, scraping, harvesting, caching, and public redisplay of photos, descriptions, and owner contacts without enterprise partnership contracts.
- **Decision**: **Rejected**. Scraping violates Rentogo Non-Negotiable Rule 3 and Indian digital property rights.

### 2.2 Global Real Estate Data Aggregators (RentCast, Mashvisor, RapidAPI providers)
- **Geographic Coverage**: Almost exclusively focused on North America, the UK, and Western Europe. Minimal to non-existent coverage for Indian Tier-1 and Tier-2 cities (Nagpur, Nashik, Chhatrapati Sambhajinagar have 0 coverage).
- **Decision**: **Inapplicable**.

### 2.3 Government & Institutional Registries (MahaRERA / IGR Maharashtra)
- **Scope**: MahaRERA mandates registration for new real estate projects and sales, but does not operate an active residential rental marketplace.
- **E-Registration of Lease Agreements**: Available via the Department of Registration and Stamps (IGR Maharashtra), but access is restricted to authorized stamping service providers and parties to the deed.
- **Decision**: **Useful for future verification partnership**, but not a source of live rental discovery feeds.

---

## 3. Formal Strategy: Path B Implementation

Based on these findings, Rentogo adheres strictly to **Path B**:

1. **Owner-Direct & Authorized Agent Submissions**:
   - Owners and verified brokers submit rental properties through `/add-property`.
   - Exact coordinates confirmed interactively by the owner on OpenStreetMap before submission.
   - Status defaults to `pending` until reviewed by Rentogo staff.
2. **Admin-Supervised Licensed Dataset Ingestion**:
   - Authorized datasets (e.g. university student housing associations, corporate relocation partners) can be imported via `POST /api/admin/import`.
   - Requires admin role, mandatory `licenseNote`, and generates row-level Zod validation reports.
3. **Pluggable Modular Adapter Architecture**:
   - Code location: `server/src/services/propertyProvider.js`.
   - Features standard contract: `fetchListings(query)`, `normalize(raw)`, `healthCheck()`.
   - Kept in codebase disabled by default (`PROPERTY_PROVIDER_NAME=""`).
   - When an enterprise licensed provider agreement is signed, it can be activated simply by configuring environment variables without rewriting the platform.
4. **Honest Empty States & Transparent UI**:
   - No fake listing feeds, placeholder mockups, or invented reviews are displayed.
   - All listings transparently show their source (`owner_submitted`, `agent_submitted`, `imported_licensed`).
