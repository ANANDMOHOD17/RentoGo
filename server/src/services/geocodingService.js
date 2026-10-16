import { env } from '../config/env.js';

// 24-hour in-memory cache for geocoded queries
const cache = new Map();
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

// Rate-limiting timestamp to enforce Nominatim max 1 request per second
let lastRequestTime = 0;

// Predefined verified coordinates for key Maharashtra launch cities & localities as a reliable fallback
const MAHARASHTRA_FALLBACK_LOCATIONS = [
  { name: 'Nagpur', city: 'Nagpur', state: 'Maharashtra', lat: 21.1458, lng: 79.0882, displayName: 'Nagpur, Maharashtra, India' },
  { name: 'Dharampeth', city: 'Nagpur', state: 'Maharashtra', lat: 21.1432, lng: 79.0601, displayName: 'Dharampeth, Nagpur, Maharashtra, India' },
  { name: 'Ramdaspeth', city: 'Nagpur', state: 'Maharashtra', lat: 21.1325, lng: 79.0722, displayName: 'Ramdaspeth, Nagpur, Maharashtra, India' },
  { name: 'Sadar', city: 'Nagpur', state: 'Maharashtra', lat: 21.1601, lng: 79.0815, displayName: 'Sadar, Nagpur, Maharashtra, India' },
  { name: 'Civil Lines', city: 'Nagpur', state: 'Maharashtra', lat: 21.1554, lng: 79.0689, displayName: 'Civil Lines, Nagpur, Maharashtra, India' },
  { name: 'Pune', city: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567, displayName: 'Pune, Maharashtra, India' },
  { name: 'Koregaon Park', city: 'Pune', state: 'Maharashtra', lat: 18.5362, lng: 73.8940, displayName: 'Koregaon Park, Pune, Maharashtra, India' },
  { name: 'Kothrud', city: 'Pune', state: 'Maharashtra', lat: 18.5074, lng: 73.8077, displayName: 'Kothrud, Pune, Maharashtra, India' },
  { name: 'Viman Nagar', city: 'Pune', state: 'Maharashtra', lat: 18.5679, lng: 73.9143, displayName: 'Viman Nagar, Pune, Maharashtra, India' },
  { name: 'Hinjawadi', city: 'Pune', state: 'Maharashtra', lat: 18.5913, lng: 73.7389, displayName: 'Hinjawadi, Pune, Maharashtra, India' },
  { name: 'Baner', city: 'Pune', state: 'Maharashtra', lat: 18.5590, lng: 73.7868, displayName: 'Baner, Pune, Maharashtra, India' },
  { name: 'Wakdewadi', city: 'Pune', state: 'Maharashtra', lat: 18.5422, lng: 73.8491, displayName: 'Wakdewadi, Pune, Maharashtra, India' },
  { name: 'Mumbai', city: 'Mumbai', state: 'Maharashtra', lat: 19.0760, lng: 72.8777, displayName: 'Mumbai, Maharashtra, India' },
  { name: 'Bandra West', city: 'Mumbai', state: 'Maharashtra', lat: 19.0596, lng: 72.8295, displayName: 'Bandra West, Mumbai, Maharashtra, India' },
  { name: 'Andheri West', city: 'Mumbai', state: 'Maharashtra', lat: 19.1363, lng: 72.8277, displayName: 'Andheri West, Mumbai, Maharashtra, India' },
  { name: 'Powai', city: 'Mumbai', state: 'Maharashtra', lat: 19.1176, lng: 72.9060, displayName: 'Powai, Mumbai, Maharashtra, India' },
  { name: 'Juhu', city: 'Mumbai', state: 'Maharashtra', lat: 19.1075, lng: 72.8263, displayName: 'Juhu, Mumbai, Maharashtra, India' },
  { name: 'Thane', city: 'Thane', state: 'Maharashtra', lat: 19.2183, lng: 72.9781, displayName: 'Thane, Maharashtra, India' },
  { name: 'Hiranandani Estate', city: 'Thane', state: 'Maharashtra', lat: 19.2618, lng: 72.9814, displayName: 'Hiranandani Estate, Thane, Maharashtra, India' },
  { name: 'Ghodbunder Road', city: 'Thane', state: 'Maharashtra', lat: 19.2731, lng: 72.9467, displayName: 'Ghodbunder Road, Thane, Maharashtra, India' },
  { name: 'Nashik', city: 'Nashik', state: 'Maharashtra', lat: 19.9975, lng: 73.7898, displayName: 'Nashik, Maharashtra, India' },
  { name: 'Mahatma Nagar', city: 'Nashik', state: 'Maharashtra', lat: 19.9882, lng: 73.7541, displayName: 'Mahatma Nagar, Nashik, Maharashtra, India' },
  { name: 'Gangapur Road', city: 'Nashik', state: 'Maharashtra', lat: 20.0152, lng: 73.7654, displayName: 'Gangapur Road, Nashik, Maharashtra, India' },
  { name: 'Chhatrapati Sambhajinagar', city: 'Chhatrapati Sambhajinagar', state: 'Maharashtra', lat: 19.8762, lng: 75.3433, displayName: 'Chhatrapati Sambhajinagar, Maharashtra, India' },
  { name: 'Aurangabad', city: 'Chhatrapati Sambhajinagar', state: 'Maharashtra', lat: 19.8762, lng: 75.3433, displayName: 'Chhatrapati Sambhajinagar (Aurangabad), Maharashtra, India' },
  { name: 'CIDCO', city: 'Chhatrapati Sambhajinagar', state: 'Maharashtra', lat: 19.8824, lng: 75.3619, displayName: 'CIDCO, Chhatrapati Sambhajinagar, Maharashtra, India' },
  { name: 'Navi Mumbai', city: 'Navi Mumbai', state: 'Maharashtra', lat: 19.0330, lng: 73.0297, displayName: 'Navi Mumbai, Maharashtra, India' },
  { name: 'Vashi', city: 'Navi Mumbai', state: 'Maharashtra', lat: 19.0771, lng: 72.9986, displayName: 'Vashi, Navi Mumbai, Maharashtra, India' }
];

export const searchGeocode = async (queryText) => {
  if (!queryText || typeof queryText !== 'string' || queryText.trim().length < 2) {
    return [];
  }

  const query = queryText.trim().toLowerCase();

  // Check cache
  const cached = cache.get(query);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.results;
  }

  // Check local fallback match first
  const localMatches = MAHARASHTRA_FALLBACK_LOCATIONS.filter(
    (loc) =>
      loc.name.toLowerCase().includes(query) ||
      loc.city.toLowerCase().includes(query) ||
      loc.displayName.toLowerCase().includes(query)
  ).map((loc) => ({
    displayName: loc.displayName,
    lat: loc.lat,
    lng: loc.lng,
    city: loc.city,
    state: loc.state,
    source: 'preset'
  }));

  // Enforce Nominatim policy: max 1 request/second
  const now = Date.now();
  const timeSinceLast = now - lastRequestTime;
  if (timeSinceLast < 1000) {
    await new Promise((resolve) => setTimeout(resolve, 1000 - timeSinceLast));
  }
  lastRequestTime = Date.now();

  try {
    const encodedQuery = encodeURIComponent(`${queryText}, Maharashtra, India`);
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?q=${encodedQuery}&format=json&addressdetails=1&countrycodes=in&viewbox=72.6,22.1,80.9,15.6&limit=5`;

    const response = await fetch(nominatimUrl, {
      headers: {
        'User-Agent': env.GEOCODING_USER_AGENT,
        Accept: 'application/json'
      },
      signal: AbortSignal.timeout(5000)
    });

    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        const liveResults = data.map((item) => {
          const addr = item.address || {};
          const city = addr.city || addr.town || addr.suburb || addr.state_district || 'Maharashtra';
          return {
            displayName: item.display_name,
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon),
            city,
            state: addr.state || 'Maharashtra',
            postalCode: addr.postcode || null,
            source: 'nominatim'
          };
        });

        // Merge live results with local matches, avoiding duplicates
        const combined = [...liveResults];
        for (const loc of localMatches) {
          if (!combined.some((c) => Math.abs(c.lat - loc.lat) < 0.01 && Math.abs(c.lng - loc.lng) < 0.01)) {
            combined.push(loc);
          }
        }

        cache.set(query, { timestamp: Date.now(), results: combined });
        return combined;
      }
    }
  } catch (err) {
    console.warn('⚠️ Nominatim geocoding lookup failed, using local presets:', err.message);
  }

  // Fallback to presets
  cache.set(query, { timestamp: Date.now(), results: localMatches });
  return localMatches;
};
