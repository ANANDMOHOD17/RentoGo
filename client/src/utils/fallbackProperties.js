/**
 * Curated fallback rental listings used ONLY when the backend API is unreachable
 * (e.g., static preview without a running Express server).
 * Live environments always fetch directly from MongoDB via /api/properties.
 */
export const fallbackProperties = [
  {
    _id: 'ref-1',
    title: 'Spacious 3 BHK Garden-Facing Flat in Dharampeth',
    propertyType: 'flat',
    locality: 'Dharampeth',
    city: 'Nagpur',
    state: 'Maharashtra',
    postalCode: '440010',
    address: '14, West High Court Road, Near Laxmi Nagar Square',
    rent: 28000,
    deposit: 60000,
    bedrooms: 3,
    bathrooms: 3,
    area: 1450,
    areaUnit: 'sqft',
    furnishing: 'semi-furnished',
    verification: 'verified',
    status: 'approved',
    featured: true,
    source: 'owner_submitted',
    availableFrom: '2026-11-01',
    location: { type: 'Point', coordinates: [79.0601, 21.1432] },
    amenities: ['parking', 'lift', 'power backup', 'water supply 24x7', 'security/CCTV', 'balcony'],
    description:
      'Well-ventilated, sunlit 3 BHK apartment in the heart of Dharampeth. Features a modular kitchen, wooden wardrobes in all bedrooms, covered car parking, 24/7 municipal water, and round-the-clock security.',
    ownerId: { name: 'Rajesh Sharma', role: 'owner' },
    contact: { method: 'phone', showPhone: true, showEmail: false, phone: '+91 98221 54321' },
    images: [
      { url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80', alt: 'Living Room' },
      { url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80', alt: 'Kitchen' },
      { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80', alt: 'Bedroom' }
    ]
  },
  {
    _id: 'ref-2',
    title: 'Sunlit 2 BHK Modern Apartment in Kothrud',
    propertyType: 'apartment',
    locality: 'Kothrud',
    city: 'Pune',
    state: 'Maharashtra',
    postalCode: '411038',
    address: 'Lane 4, Paud Road, Ideal Colony',
    rent: 24500,
    deposit: 50000,
    bedrooms: 2,
    bathrooms: 2,
    area: 1080,
    areaUnit: 'sqft',
    furnishing: 'furnished',
    verification: 'verified',
    status: 'approved',
    featured: true,
    source: 'owner_submitted',
    availableFrom: '2026-11-10',
    location: { type: 'Point', coordinates: [73.8169, 18.5074] },
    amenities: ['wifi/broadband', 'air conditioning', 'parking', 'gym', 'lift', 'security/CCTV'],
    description:
      'Thoughtfully furnished 2 BHK apartment near Kothrud Metro Station with high-speed broadband, ergonomic study corner, AC in both bedrooms, and tranquil hilltop views.',
    ownerId: { name: 'Priya Deshmukh', role: 'owner' },
    contact: { method: 'phone', showPhone: true, showEmail: true, phone: '+91 98902 33445', email: 'priya.deshmukh@example.com' },
    images: [
      { url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80', alt: 'Apartment Living Area' },
      { url: 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=800&q=80', alt: 'Dining & Kitchen' }
    ]
  },
  {
    _id: 'ref-3',
    title: 'Independent 3 BHK Villa Home near Gangapur Road',
    propertyType: 'house',
    locality: 'Gangapur Road',
    city: 'Nashik',
    state: 'Maharashtra',
    postalCode: '422013',
    address: '22, Serene Meadows Enclave, Gangapur Road',
    rent: 32000,
    deposit: 75000,
    bedrooms: 3,
    bathrooms: 3,
    area: 1850,
    areaUnit: 'sqft',
    furnishing: 'semi-furnished',
    verification: 'verified',
    status: 'approved',
    featured: true,
    source: 'owner_submitted',
    availableFrom: '2026-11-05',
    location: { type: 'Point', coordinates: [73.7586, 20.0086] },
    amenities: ['parking', 'garden/park', 'pet friendly', 'power backup', 'water supply 24x7', 'balcony'],
    description:
      'Quiet independent residential house surrounded by greenery off Gangapur Road. Features a private veranda, dedicated covered parking for two vehicles, and pet-friendly private courtyard.',
    ownerId: { name: 'Vikram Joshi', role: 'owner' },
    contact: { method: 'inquiry', showPhone: false, showEmail: false },
    images: [
      { url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1000&q=80', alt: 'Independent House Exterior' },
      { url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80', alt: 'Living Space' }
    ]
  },
  {
    _id: 'ref-4',
    title: 'Contemporary Studio Suite in Bandra West',
    propertyType: 'studio',
    locality: 'Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400050',
    address: '302, Sea Breeze Residency, Pali Hill',
    rent: 48000,
    deposit: 120000,
    bedrooms: 1,
    bathrooms: 1,
    area: 540,
    areaUnit: 'sqft',
    furnishing: 'furnished',
    verification: 'verified',
    status: 'approved',
    featured: true,
    source: 'agent_submitted',
    availableFrom: '2026-10-25',
    location: { type: 'Point', coordinates: [72.8295, 19.0596] },
    amenities: ['wifi/broadband', 'air conditioning', 'lift', 'security/CCTV', 'modular kitchen'],
    description:
      'Designer furnished studio apartment nestled along leafy Pali Hill in Bandra West. Walking distance to Carter Road promenade, cafes, and quick access to BKC.',
    ownerId: { name: 'Rohit Mehta (Premier Realty)', role: 'agent' },
    contact: { method: 'phone', showPhone: true, showEmail: true, phone: '+91 98200 99887', email: 'rohit.mehta.realty@example.com' },
    images: [
      { url: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1000&q=80', alt: 'Studio Interior' },
      { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80', alt: 'Bedroom Suite' }
    ]
  }
];

export const toGuestFallbackProperty = (prop) => ({
  _id: prop._id,
  title: prop.title,
  propertyType: prop.propertyType,
  rent: prop.rent,
  currency: 'INR',
  locality: prop.locality,
  city: prop.city,
  state: prop.state,
  bedrooms: prop.bedrooms,
  bathrooms: prop.bathrooms,
  area: prop.area,
  areaUnit: prop.areaUnit,
  furnishing: prop.furnishing,
  images: prop.images,
  source: prop.source,
  status: prop.status,
  verification: prop.verification,
  featured: prop.featured,
  location: prop.location,
  isRestricted: true
});
