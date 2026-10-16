import { env } from '../config/env.js';
import Property from '../models/Property.js';

/**
 * Modular external property provider adapter (PRD Section 5.3)
 * Path B active by default: Owner/Agent submitted listings + licensed imports.
 * If external provider credentials are supplied, this adapter can sync authorized external datasets.
 */
class PropertyProviderService {
  constructor() {
    this.name = env.PROPERTY_PROVIDER_NAME || null;
    this.apiKey = env.PROPERTY_PROVIDER_API_KEY || null;
    this.baseUrl = env.PROPERTY_PROVIDER_BASE_URL || null;
    this.isEnabled = Boolean(this.name && this.apiKey && this.baseUrl);
  }

  /**
   * Health check for external provider
   */
  async healthCheck() {
    if (!this.isEnabled) {
      return {
        enabled: false,
        status: 'disabled',
        message: 'No external property provider configured. Operating in authentic native mode (owner-submitted and licensed datasets).'
      };
    }

    try {
      // If enabled, perform a lightweight ping to baseUrl
      const res = await fetch(`${this.baseUrl}/health`, {
        headers: { Authorization: `Bearer ${this.apiKey}` },
        signal: AbortSignal.timeout(4000)
      });
      return {
        enabled: true,
        status: res.ok ? 'connected' : 'degraded',
        statusCode: res.status
      };
    } catch (err) {
      return {
        enabled: true,
        status: 'unreachable',
        error: err.message
      };
    }
  }

  /**
   * Normalize an external raw item into standard Rentogo property schema
   */
  normalize(rawItem) {
    if (!rawItem) return null;

    let location = undefined;
    if (
      typeof rawItem.latitude === 'number' &&
      typeof rawItem.longitude === 'number' &&
      rawItem.latitude >= -90 &&
      rawItem.latitude <= 90 &&
      rawItem.longitude >= -180 &&
      rawItem.longitude <= 180
    ) {
      location = {
        type: 'Point',
        coordinates: [rawItem.longitude, rawItem.latitude] // GeoJSON [lng, lat]
      };
    }

    return {
      title: rawItem.title || 'Rental Listing',
      description: rawItem.description || 'Rental property in Maharashtra',
      propertyType: ['house', 'apartment', 'flat', 'studio', 'room'].includes(rawItem.propertyType)
        ? rawItem.propertyType
        : 'apartment',
      rent: Math.round(Number(rawItem.rent) || 10000),
      currency: 'INR',
      deposit: rawItem.deposit ? Math.round(Number(rawItem.deposit)) : null,
      address: rawItem.address || '',
      locality: rawItem.locality || 'Unknown',
      city: rawItem.city || 'Maharashtra',
      state: 'Maharashtra',
      postalCode: rawItem.postalCode || '400001',
      location,
      bedrooms: rawItem.bedrooms ? Number(rawItem.bedrooms) : null,
      bathrooms: rawItem.bathrooms ? Number(rawItem.bathrooms) : null,
      area: rawItem.area ? Number(rawItem.area) : null,
      areaUnit: 'sqft',
      furnishing: ['furnished', 'semi-furnished', 'unfurnished'].includes(rawItem.furnishing)
        ? rawItem.furnishing
        : null,
      amenities: Array.isArray(rawItem.amenities) ? rawItem.amenities : [],
      images: Array.isArray(rawItem.images) ? rawItem.images : [],
      source: 'external_api',
      sourceProvider: this.name || 'External Provider',
      externalId: String(rawItem.id || rawItem.externalId || ''),
      status: 'approved',
      verification: 'unverified'
    };
  }

  /**
   * Fetch listings from external provider
   */
  async fetchListings(query = {}) {
    if (!this.isEnabled) {
      return { success: false, items: [], message: 'External provider is not configured or enabled.' };
    }

    try {
      const url = new URL(`${this.baseUrl}/listings`);
      if (query.city) url.searchParams.append('city', query.city);
      if (query.limit) url.searchParams.append('limit', query.limit);

      const response = await fetch(url.toString(), {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          Accept: 'application/json'
        },
        signal: AbortSignal.timeout(8000)
      });

      if (!response.ok) {
        throw new Error(`Provider responded with status ${response.status}`);
      }

      const data = await response.json();
      const rawList = Array.isArray(data) ? data : data.results || data.listings || [];
      const normalized = rawList.map((item) => this.normalize(item)).filter(Boolean);

      return { success: true, items: normalized };
    } catch (err) {
      console.warn('⚠️ Property provider fetch failed:', err.message);
      return { success: false, items: [], error: err.message };
    }
  }
}

export const propertyProvider = new PropertyProviderService();
export default propertyProvider;
