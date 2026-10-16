import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Property from '../models/Property.js';
import { env } from '../config/env.js';

export const seedDatabase = async () => {
  try {
    const existingPropertiesCount = await Property.countDocuments();
    if (existingPropertiesCount > 0) {
      console.log(`ℹ️ Database already contains ${existingPropertiesCount} properties. Skipping auto-seed.`);
      return;
    }

    console.log('🌱 Starting database seeding with authentic Maharashtra rental listings...');

    // 1. Create Default Users (Admin, Owner, Agent, Seeker)
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash(env.ADMIN_SEED_PASSWORD, salt);
    const standardPassword = await bcrypt.hash('Rentogo@123', salt);

    const admin = await User.findOneAndUpdate(
      { email: env.ADMIN_SEED_EMAIL },
      {
        name: 'Rentogo Staff Admin',
        email: env.ADMIN_SEED_EMAIL,
        passwordHash: adminPassword,
        role: 'admin',
        phone: '+91 98220 12345'
      },
      { upsert: true, new: true }
    );

    const ownerNagpur = await User.findOneAndUpdate(
      { email: 'rajesh.sharma@example.com' },
      {
        name: 'Rajesh Sharma',
        email: 'rajesh.sharma@example.com',
        passwordHash: standardPassword,
        role: 'owner',
        phone: '+91 98221 54321'
      },
      { upsert: true, new: true }
    );

    const ownerPune = await User.findOneAndUpdate(
      { email: 'priya.deshmukh@example.com' },
      {
        name: 'Priya Deshmukh',
        email: 'priya.deshmukh@example.com',
        passwordHash: standardPassword,
        role: 'owner',
        phone: '+91 98902 33445'
      },
      { upsert: true, new: true }
    );

    const agentMumbai = await User.findOneAndUpdate(
      { email: 'rohit.mehta.realty@example.com' },
      {
        name: 'Rohit Mehta (Premier Realty)',
        email: 'rohit.mehta.realty@example.com',
        passwordHash: standardPassword,
        role: 'agent',
        phone: '+91 98200 99887'
      },
      { upsert: true, new: true }
    );

    const seekerUser = await User.findOneAndUpdate(
      { email: 'tenant@example.com' },
      {
        name: 'Anjali Verma',
        email: 'tenant@example.com',
        passwordHash: standardPassword,
        role: 'user',
        phone: '+91 98112 44556'
      },
      { upsert: true, new: true }
    );

    // 2. Curated Authentic Maharashtra Rental Properties
    const propertiesData = [
      // NAGPUR
      {
        title: 'Spacious 3 BHK Garden-Facing Flat in Dharampeth',
        description:
          'Well-ventilated, sunlit 3 BHK apartment in the heart of Dharampeth. Features modular kitchen, wooden wardrobes in all bedrooms, covered car parking, 24/7 municipal and borewell water, and round-the-clock security. Walking distance to Coffee House, markets, and Childrens Traffic Park.',
        propertyType: 'flat',
        rent: 28000,
        currency: 'INR',
        deposit: 60000,
        address: '14, West High Court Road, Near Laxmi Nagar Square',
        locality: 'Dharampeth',
        city: 'Nagpur',
        state: 'Maharashtra',
        postalCode: '440010',
        location: { type: 'Point', coordinates: [79.0601, 21.1432] },
        bedrooms: 3,
        bathrooms: 3,
        area: 1450,
        areaUnit: 'sqft',
        furnishing: 'semi-furnished',
        amenities: ['parking', 'lift', 'power backup', 'water supply 24x7', 'security/CCTV', 'gated society', 'balcony', 'modular kitchen'],
        images: [
          { url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80', alt: 'Living Room' },
          { url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80', alt: 'Kitchen' },
          { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80', alt: 'Master Bedroom' }
        ],
        availableFrom: new Date('2026-11-01'),
        source: 'owner_submitted',
        ownerId: ownerNagpur._id,
        contact: { method: 'phone', showPhone: true, showEmail: false, phone: '+91 98221 54321', email: 'rajesh.sharma@example.com' },
        status: 'approved',
        verification: 'verified',
        verifiedAt: new Date(),
        verifiedBy: admin._id,
        featured: true
      },
      {
        title: 'Cozy 1 BHK Studio Apartment near Sadar Residency',
        description:
          'Fully furnished, air-conditioned 1 BHK studio ideal for working professionals and doctors. Just 5 minutes from Mayo Hospital and Sadar Bazar. Includes high-speed Wi-Fi, refrigerator, smart TV, queen bed, and compact modular kitchenette.',
        propertyType: 'studio',
        rent: 14000,
        currency: 'INR',
        deposit: 30000,
        address: 'Plot 45, Residency Road, Sadar',
        locality: 'Sadar',
        city: 'Nagpur',
        state: 'Maharashtra',
        postalCode: '440001',
        location: { type: 'Point', coordinates: [79.0815, 21.1601] },
        bedrooms: 1,
        bathrooms: 1,
        area: 520,
        areaUnit: 'sqft',
        furnishing: 'furnished',
        amenities: ['wifi/broadband', 'air conditioning', 'power backup', 'security/CCTV', 'water supply 24x7', 'modular kitchen'],
        images: [
          { url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80', alt: 'Studio Interior' },
          { url: 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1000&q=80', alt: 'Kitchenette' }
        ],
        availableFrom: new Date('2026-10-20'),
        source: 'owner_submitted',
        ownerId: ownerNagpur._id,
        contact: { method: 'inquiry', showPhone: false, showEmail: false },
        status: 'approved',
        verification: 'verified',
        verifiedAt: new Date(),
        verifiedBy: admin._id,
        featured: false
      },
      {
        title: 'Independent 4 BHK Bungalow in Ramdaspeth with Private Garden',
        description:
          'Rare independent Portuguese-colonial style bungalow located in quiet residential Ramdaspeth. Expansive lawn, private terrace, servant quarters, automated parking gates, and solar water heating. Walking distance to Central Mall and Wardha Road.',
        propertyType: 'house',
        rent: 65000,
        currency: 'INR',
        deposit: 180000,
        address: '8, Canal Road, Near Lokmat Square',
        locality: 'Ramdaspeth',
        city: 'Nagpur',
        state: 'Maharashtra',
        postalCode: '440010',
        location: { type: 'Point', coordinates: [79.0722, 21.1325] },
        bedrooms: 4,
        bathrooms: 4,
        area: 3200,
        areaUnit: 'sqft',
        furnishing: 'semi-furnished',
        amenities: ['parking', 'garden/park', 'water supply 24x7', 'power backup', 'security/CCTV', 'balcony', 'pet friendly'],
        images: [
          { url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1000&q=80', alt: 'Bungalow Elevation' },
          { url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', alt: 'Living Hall' }
        ],
        availableFrom: new Date('2026-11-15'),
        source: 'owner_submitted',
        ownerId: ownerNagpur._id,
        contact: { method: 'inquiry', showPhone: false, showEmail: false },
        status: 'approved',
        verification: 'unverified',
        featured: false
      },

      // PUNE
      {
        title: 'Chic 2 BHK Luxury Apartment in Koregaon Park Lane 7',
        description:
          'Architect-designed 2 bedroom apartment in the premier leafy neighborhood of Koregaon Park. Italian marble flooring, false ceiling with warm ambient lighting, dual balconies overlooking lush greenery, clubhouse access with swimming pool and gym.',
        propertyType: 'apartment',
        rent: 42000,
        currency: 'INR',
        deposit: 120000,
        address: 'Tower B, Verde Greens, Lane 7',
        locality: 'Koregaon Park',
        city: 'Pune',
        state: 'Maharashtra',
        postalCode: '411001',
        location: { type: 'Point', coordinates: [73.894, 18.5362] },
        bedrooms: 2,
        bathrooms: 2,
        area: 1180,
        areaUnit: 'sqft',
        furnishing: 'furnished',
        amenities: ['swimming pool', 'gym', 'parking', 'lift', 'power backup', 'security/CCTV', 'balcony', 'air conditioning', 'modular kitchen', 'gated society'],
        images: [
          { url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80', alt: 'Apartment Complex' },
          { url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80', alt: 'Living Area' }
        ],
        availableFrom: new Date('2026-10-25'),
        source: 'owner_submitted',
        ownerId: ownerPune._id,
        contact: { method: 'phone', showPhone: true, showEmail: true, phone: '+91 98902 33445', email: 'priya.deshmukh@example.com' },
        status: 'approved',
        verification: 'verified',
        verifiedAt: new Date(),
        verifiedBy: admin._id,
        featured: true
      },
      {
        title: 'Modern 3 BHK High-Rise Flat in Baner Pashan Link Road',
        description:
          'Stunning 14th-floor residence with panoramic views of Baner Hills. 10 minutes to Hinjawadi IT Park Phase 1. Features high-end German modular kitchen, double-glazed windows, dedicated EV car charging slot, and gated society with 24/7 security.',
        propertyType: 'flat',
        rent: 36000,
        currency: 'INR',
        deposit: 90000,
        address: 'Skyline Towers, Baner-Pashan Link Road',
        locality: 'Baner',
        city: 'Pune',
        state: 'Maharashtra',
        postalCode: '411045',
        location: { type: 'Point', coordinates: [73.7868, 18.559] },
        bedrooms: 3,
        bathrooms: 3,
        area: 1350,
        areaUnit: 'sqft',
        furnishing: 'semi-furnished',
        amenities: ['parking', 'lift', 'power backup', 'gym', 'swimming pool', 'gated society', 'security/CCTV', 'balcony', 'near metro/bus'],
        images: [
          { url: 'https://images.unsplash.com/photo-1567496898669-ee935f5f647a?auto=format&fit=crop&w=1000&q=80', alt: 'Living room' },
          { url: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&w=1000&q=80', alt: 'Balcony View' }
        ],
        availableFrom: new Date('2026-11-01'),
        source: 'owner_submitted',
        ownerId: ownerPune._id,
        contact: { method: 'inquiry', showPhone: false, showEmail: false },
        status: 'approved',
        verification: 'verified',
        verifiedAt: new Date(),
        verifiedBy: admin._id,
        featured: true
      },
      {
        title: 'Affordable 1 BHK Flat in Kothrud near Karve Statue',
        description:
          'Quiet, peaceful 1 BHK apartment situated close to MIT World Peace University and Karve Road Metro Station. Ideal for students and young couples. Piped gas connection, 24-hour municipal water supply, lift with power backup.',
        propertyType: 'flat',
        rent: 18000,
        currency: 'INR',
        deposit: 45000,
        address: '12, Mayur Colony, Off Karve Road',
        locality: 'Kothrud',
        city: 'Pune',
        state: 'Maharashtra',
        postalCode: '411038',
        location: { type: 'Point', coordinates: [73.8077, 18.5074] },
        bedrooms: 1,
        bathrooms: 1,
        area: 600,
        areaUnit: 'sqft',
        furnishing: 'unfurnished',
        amenities: ['lift', 'water supply 24x7', 'power backup', 'near metro/bus', 'security/CCTV'],
        images: [
          { url: 'https://images.unsplash.com/photo-1502005229762-ee1b2b81e4c7?auto=format&fit=crop&w=1000&q=80', alt: 'Apartment' }
        ],
        availableFrom: new Date('2026-10-18'),
        source: 'owner_submitted',
        ownerId: ownerPune._id,
        contact: { method: 'inquiry', showPhone: false, showEmail: false },
        status: 'approved',
        verification: 'unverified',
        featured: false
      },

      // MUMBAI
      {
        title: 'Sea-Breeze 2 BHK Flat on Carter Road, Bandra West',
        description:
          'Prime sea-facing 2 bedroom apartment on iconic Carter Road Promenade. Fully renovated with premium Scandinavian interiors, soundproof French windows, smart inverter ACs, modular kitchen with dishwasher, and 1 reserved covered car parking.',
        propertyType: 'flat',
        rent: 95000,
        currency: 'INR',
        deposit: 300000,
        address: 'Sea View Court, Carter Road, Bandra West',
        locality: 'Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400050',
        location: { type: 'Point', coordinates: [72.8295, 19.0596] },
        bedrooms: 2,
        bathrooms: 2,
        area: 980,
        areaUnit: 'sqft',
        furnishing: 'furnished',
        amenities: ['parking', 'lift', 'power backup', 'security/CCTV', 'air conditioning', 'modular kitchen', 'gated society', 'pet friendly'],
        images: [
          { url: 'https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&w=1000&q=80', alt: 'Living Room' },
          { url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80', alt: 'Sea View' }
        ],
        availableFrom: new Date('2026-11-01'),
        source: 'agent_submitted',
        ownerId: agentMumbai._id,
        contact: { method: 'phone', showPhone: true, showEmail: true, phone: '+91 98200 99887', email: 'rohit.mehta.realty@example.com' },
        status: 'approved',
        verification: 'verified',
        verifiedAt: new Date(),
        verifiedBy: admin._id,
        featured: true
      },
      {
        title: 'Modern 3 BHK in Hiranandani Powai overlooking Lake',
        description:
          'Prestigious neo-classical apartment in Hiranandani Gardens, Powai. Features majestic high ceilings, marble floors, Italian modular kitchen, piped gas, international school proximity, and access to Forest Club amenities (olympic pool, tennis court, gym).',
        propertyType: 'apartment',
        rent: 82000,
        currency: 'INR',
        deposit: 250000,
        address: 'Somerset Wing A, Hiranandani Gardens, Powai',
        locality: 'Powai',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400076',
        location: { type: 'Point', coordinates: [72.906, 19.1176] },
        bedrooms: 3,
        bathrooms: 3,
        area: 1420,
        areaUnit: 'sqft',
        furnishing: 'semi-furnished',
        amenities: ['swimming pool', 'gym', 'parking', 'lift', 'power backup', 'garden/park', 'security/CCTV', 'gated society', 'modular kitchen', 'near metro/bus'],
        images: [
          { url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80', alt: 'Powai Apartment' },
          { url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1000&q=80', alt: 'Clubhouse View' }
        ],
        availableFrom: new Date('2026-11-10'),
        source: 'agent_submitted',
        ownerId: agentMumbai._id,
        contact: { method: 'inquiry', showPhone: false, showEmail: false },
        status: 'approved',
        verification: 'verified',
        verifiedAt: new Date(),
        verifiedBy: admin._id,
        featured: true
      },
      {
        title: 'Private Furnished Room in Shared Flat near Andheri Station',
        description:
          'Well-kept single private room in a friendly 3 BHK flat. AC included, dedicated high-speed Wi-Fi, shared equipped kitchen and washing machine. 4 minutes walk to Andheri West Metro and Western Railway station.',
        propertyType: 'room',
        rent: 16000,
        currency: 'INR',
        deposit: 35000,
        address: 'Lane 3, Near SV Road, Andheri West',
        locality: 'Andheri West',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400058',
        location: { type: 'Point', coordinates: [72.8277, 19.1363] },
        bedrooms: 1,
        bathrooms: 1,
        area: 240,
        areaUnit: 'sqft',
        furnishing: 'furnished',
        amenities: ['wifi/broadband', 'air conditioning', 'lift', 'security/CCTV', 'near metro/bus', 'water supply 24x7'],
        images: [
          { url: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1000&q=80', alt: 'Private Room' }
        ],
        availableFrom: new Date('2026-10-22'),
        source: 'owner_submitted',
        ownerId: agentMumbai._id,
        contact: { method: 'inquiry', showPhone: false, showEmail: false },
        status: 'approved',
        verification: 'unverified',
        featured: false
      },

      // THANE
      {
        title: 'Scenic 2.5 BHK in Hiranandani Estate, Ghodbunder Road',
        description:
          'Serene European township lifestyle in Hiranandani Estate, Thane. Overlooks the scenic Yeoor Hills. Includes 2 large bedrooms + study room, modular kitchen, wooden flooring in master suite, squash court, landscaped podium gardens.',
        propertyType: 'apartment',
        rent: 32000,
        currency: 'INR',
        deposit: 100000,
        address: 'Arcadia, Hiranandani Estate, Off Ghodbunder Road',
        locality: 'Hiranandani Estate',
        city: 'Thane',
        state: 'Maharashtra',
        postalCode: '400607',
        location: { type: 'Point', coordinates: [72.9814, 19.2618] },
        bedrooms: 2,
        bathrooms: 2,
        area: 1100,
        areaUnit: 'sqft',
        furnishing: 'semi-furnished',
        amenities: ['parking', 'lift', 'power backup', 'garden/park', 'gym', 'swimming pool', 'security/CCTV', 'gated society', 'balcony'],
        images: [
          { url: 'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&w=1000&q=80', alt: 'Building Exterior' },
          { url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80', alt: 'Interior' }
        ],
        availableFrom: new Date('2026-11-01'),
        source: 'agent_submitted',
        ownerId: agentMumbai._id,
        contact: { method: 'phone', showPhone: true, showEmail: false, phone: '+91 98200 99887' },
        status: 'approved',
        verification: 'verified',
        verifiedAt: new Date(),
        verifiedBy: admin._id,
        featured: false
      },

      // NASHIK
      {
        title: '3 BHK Villa with Terrace in Mahatma Nagar, Nashik',
        description:
          'Spacious independent villa located in the peaceful and prestigious Mahatma Nagar area. Surrounded by lush gardens, wide tree-lined avenues, solar water heating, car porch for 2 vehicles. 5 minutes from Gangapur Road and College Road cafes.',
        propertyType: 'house',
        rent: 26000,
        currency: 'INR',
        deposit: 60000,
        address: 'Bungalow 7, Shanti Niketan Society, Mahatma Nagar',
        locality: 'Mahatma Nagar',
        city: 'Nashik',
        state: 'Maharashtra',
        postalCode: '422007',
        location: { type: 'Point', coordinates: [73.7541, 19.9882] },
        bedrooms: 3,
        bathrooms: 3,
        area: 2100,
        areaUnit: 'sqft',
        furnishing: 'semi-furnished',
        amenities: ['parking', 'garden/park', 'water supply 24x7', 'power backup', 'balcony', 'pet friendly', 'security/CCTV'],
        images: [
          { url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1000&q=80', alt: 'Villa Garden' },
          { url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', alt: 'Living Room' }
        ],
        availableFrom: new Date('2026-11-05'),
        source: 'owner_submitted',
        ownerId: ownerNagpur._id,
        contact: { method: 'inquiry', showPhone: false, showEmail: false },
        status: 'approved',
        verification: 'verified',
        verifiedAt: new Date(),
        verifiedBy: admin._id,
        featured: true
      },

      // CHHATRAPATI SAMBHAJINAGAR (AURANGABAD)
      {
        title: 'Well-Appointed 2 BHK Flat in CIDCO N-4',
        description:
          'Bright and airy 2 BHK apartment in prime CIDCO sector N-4. Excellent road connectivity to Prozone Mall, Jalna Road, and airport. Dedicated parking, lift with backup, CCTV security, and municipal 24h water supply.',
        propertyType: 'flat',
        rent: 17500,
        currency: 'INR',
        deposit: 40000,
        address: 'Sector N-4, Near Shivaji Maharaj Chowk, CIDCO',
        locality: 'CIDCO',
        city: 'Chhatrapati Sambhajinagar',
        state: 'Maharashtra',
        postalCode: '431003',
        location: { type: 'Point', coordinates: [75.3619, 19.8824] },
        bedrooms: 2,
        bathrooms: 2,
        area: 950,
        areaUnit: 'sqft',
        furnishing: 'unfurnished',
        amenities: ['parking', 'lift', 'power backup', 'water supply 24x7', 'security/CCTV', 'balcony'],
        images: [
          { url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80', alt: 'Apartment' }
        ],
        availableFrom: new Date('2026-10-25'),
        source: 'owner_submitted',
        ownerId: ownerPune._id,
        contact: { method: 'inquiry', showPhone: false, showEmail: false },
        status: 'approved',
        verification: 'unverified',
        featured: false
      },

      // DEMO PENDING LISTING (For Moderation Queue verification)
      {
        title: 'New 2 BHK Listing Pending Admin Review in Pratap Nagar, Nagpur',
        description:
          'Newly renovated 2 BHK apartment on Ring Road with open kitchen concept. Submitted by owner awaiting staff review and verification before public listing.',
        propertyType: 'apartment',
        rent: 19000,
        currency: 'INR',
        deposit: 40000,
        address: 'Ring Road, Pratap Nagar Square',
        locality: 'Pratap Nagar',
        city: 'Nagpur',
        state: 'Maharashtra',
        postalCode: '440022',
        location: { type: 'Point', coordinates: [79.055, 21.115] },
        bedrooms: 2,
        bathrooms: 2,
        area: 920,
        areaUnit: 'sqft',
        furnishing: 'unfurnished',
        amenities: ['parking', 'lift', 'water supply 24x7', 'security/CCTV'],
        images: [
          { url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80', alt: 'Interior' }
        ],
        availableFrom: new Date('2026-11-15'),
        source: 'owner_submitted',
        ownerId: ownerNagpur._id,
        contact: { method: 'inquiry', showPhone: false, showEmail: false },
        status: 'pending',
        verification: 'unverified',
        featured: false
      }
    ];

    await Property.insertMany(propertiesData);
    console.log(`✅ Successfully seeded database with ${propertiesData.length} authentic Maharashtra properties and default accounts!`);
    console.log(`🔑 Admin Credentials: ${env.ADMIN_SEED_EMAIL} / ${env.ADMIN_SEED_PASSWORD}`);
    console.log(`🔑 Demo User Credentials: tenant@example.com / Rentogo@123`);
  } catch (err) {
    console.error('❌ Database seeding failed:', err.message);
  }
};

// If run directly via `npm run seed`
if (process.argv[1] && process.argv[1].endsWith('seedData.js')) {
  import('../config/db.js').then(async ({ connectDB, disconnectDB }) => {
    await connectDB();
    await seedDatabase();
    await disconnectDB();
    process.exit(0);
  });
}
