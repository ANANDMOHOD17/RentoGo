import { z } from 'zod';

export const ALLOWED_AMENITIES = [
  'parking',
  'lift',
  'power backup',
  'water supply 24x7',
  'security/CCTV',
  'gated society',
  'gym',
  'swimming pool',
  'garden/park',
  'balcony',
  'air conditioning',
  'modular kitchen',
  'wifi/broadband',
  'pet friendly',
  'near metro/bus',
  'wheelchair access'
];

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name cannot exceed 100 characters'),
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['user', 'owner', 'agent']).default('user'),
  phone: z.string().trim().optional().nullable()
});

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required')
});

export const propertyCreateSchema = z.object({
  title: z.string().trim().min(10, 'Title must be at least 10 characters').max(120, 'Title cannot exceed 120 characters'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(5000, 'Description cannot exceed 5000 characters'),
  propertyType: z.enum(['house', 'apartment', 'flat', 'studio', 'room']),
  rent: z.coerce.number().int().min(500, 'Minimum rent is ₹500').max(10000000, 'Rent exceeds maximum allowed limit'),
  deposit: z.coerce.number().min(0).optional().nullable(),
  address: z.string().trim().min(3, 'Address must be at least 3 characters'),
  locality: z.string().trim().min(2, 'Locality is required'),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().default('Maharashtra'),
  postalCode: z.string().regex(/^[1-9][0-9]{5}$/, 'Postal code must be a valid 6-digit Indian PIN code'),
  latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
  bedrooms: z.coerce.number().int().min(0).max(20).optional().nullable(),
  bathrooms: z.coerce.number().int().min(0).max(20).optional().nullable(),
  area: z.coerce.number().min(1).optional().nullable(),
  areaUnit: z.enum(['sqft', 'sqm']).default('sqft'),
  furnishing: z.enum(['furnished', 'semi-furnished', 'unfurnished']).optional().nullable(),
  amenities: z.array(z.string()).default([]),
  images: z
    .array(
      z.object({
        url: z.string().url('Invalid image URL'),
        publicId: z.string().optional().nullable(),
        alt: z.string().optional()
      })
    )
    .min(1, 'Please provide at least 1 property image')
    .max(10, 'Maximum 10 images allowed'),
  availableFrom: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)).optional().nullable(),
  contact: z
    .object({
      method: z.enum(['inquiry', 'phone', 'email']).default('inquiry'),
      showPhone: z.boolean().default(false),
      showEmail: z.boolean().default(false),
      phone: z.string().optional().nullable(),
      email: z.string().optional().nullable()
    })
    .default({})
});

export const propertyUpdateSchema = propertyCreateSchema.partial();

export const propertyQuerySchema = z
  .object({
    q: z.string().trim().optional(),
    city: z.string().trim().optional(),
    locality: z.string().trim().optional(),
    postalCode: z.string().trim().optional(),
    type: z.string().trim().optional(),
    minRent: z.coerce.number().min(0).optional(),
    maxRent: z.coerce.number().min(0).optional(),
    bedrooms: z.coerce.number().int().min(0).optional(),
    bathrooms: z.coerce.number().int().min(0).optional(),
    furnishing: z.enum(['furnished', 'semi-furnished', 'unfurnished']).optional(),
    availableFrom: z.string().optional(),
    amenities: z.string().optional(),
    source: z.string().optional(),
    verified: z.string().optional(),
    bbox: z.string().optional(), // west,south,east,north
    sort: z.enum(['newest', 'rent_asc', 'rent_desc']).default('newest'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12)
  })
  .refine(
    (data) => {
      if (data.minRent !== undefined && data.maxRent !== undefined) {
        return data.minRent <= data.maxRent;
      }
      return true;
    },
    {
      message: 'minRent must be less than or equal to maxRent',
      path: ['minRent']
    }
  );

export const inquiryCreateSchema = z.object({
  propertyId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid property ID'),
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  phone: z.string().trim().optional().nullable(),
  message: z.string().trim().min(5, 'Message must be at least 5 characters').max(2000),
  type: z.enum(['message', 'visit']).default('message'),
  preferredVisitDate: z.string().optional().nullable()
});
