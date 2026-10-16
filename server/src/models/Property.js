import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required'],
      minlength: [10, 'Title must be at least 10 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
      trim: true
    },
    propertyType: {
      type: String,
      required: [true, 'Property type is required'],
      enum: {
        values: ['house', 'apartment', 'flat', 'studio', 'room'],
        message: '{VALUE} is not a valid property type'
      }
    },
    rent: {
      type: Number,
      required: [true, 'Monthly rent is required'],
      min: [500, 'Rent must be at least 500 INR'],
      max: [10000000, 'Rent exceeds maximum allowed limit']
    },
    currency: {
      type: String,
      default: 'INR'
    },
    deposit: {
      type: Number,
      default: null,
      min: [0, 'Deposit cannot be negative']
    },
    address: {
      type: String,
      required: [true, 'Street address is required'],
      trim: true
    },
    locality: {
      type: String,
      required: [true, 'Locality/Area is required'],
      trim: true,
      index: true
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      index: true
    },
    state: {
      type: String,
      default: 'Maharashtra',
      trim: true
    },
    postalCode: {
      type: String,
      required: [true, 'Postal code is required'],
      match: [/^[1-9][0-9]{5}$/, 'Postal code must be a valid 6-digit Indian PIN code']
    },
    // GeoJSON Point [longitude, latitude]
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [lng, lat]
        default: undefined
      }
    },
    bedrooms: {
      type: Number,
      default: null,
      min: [0, 'Bedrooms cannot be negative'],
      max: [20, 'Bedrooms cannot exceed 20']
    },
    bathrooms: {
      type: Number,
      default: null,
      min: [0, 'Bathrooms cannot be negative'],
      max: [20, 'Bathrooms cannot exceed 20']
    },
    area: {
      type: Number,
      default: null,
      min: [1, 'Area must be greater than 0']
    },
    areaUnit: {
      type: String,
      enum: ['sqft', 'sqm'],
      default: 'sqft'
    },
    furnishing: {
      type: String,
      enum: ['furnished', 'semi-furnished', 'unfurnished', null],
      default: null
    },
    amenities: {
      type: [String],
      default: []
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: null },
        alt: { type: String, default: 'Property photo' }
      }
    ],
    availableFrom: {
      type: Date,
      default: null
    },
    source: {
      type: String,
      enum: ['owner_submitted', 'agent_submitted', 'imported_licensed', 'external_api'],
      default: 'owner_submitted'
    },
    sourceProvider: {
      type: String,
      default: null
    },
    externalId: {
      type: String,
      default: null
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    contact: {
      method: {
        type: String,
        enum: ['inquiry', 'phone', 'email'],
        default: 'inquiry'
      },
      showPhone: {
        type: Boolean,
        default: false
      },
      showEmail: {
        type: Boolean,
        default: false
      },
      phone: {
        type: String,
        default: null
      },
      email: {
        type: String,
        default: null
      }
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'removed', 'rented'],
      default: 'pending',
      index: true
    },
    rejectionReason: {
      type: String,
      default: null
    },
    verification: {
      type: String,
      enum: ['unverified', 'verified'],
      default: 'unverified'
    },
    verifiedAt: {
      type: Date,
      default: null
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    featured: {
      type: Boolean,
      default: false,
      index: true
    },
    isDemo: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Indexes
propertySchema.index({ location: '2dsphere' }, { sparse: true });
propertySchema.index({ status: 1, city: 1, propertyType: 1, rent: 1 });
propertySchema.index({ title: 'text', locality: 'text', city: 'text', address: 'text' });
propertySchema.index({ source: 1, externalId: 1 }, { unique: true, sparse: true });
propertySchema.index({ createdAt: -1 });

// Helper to sanitize contact details for public views unless explicitly authorized
propertySchema.methods.toPublicJSON = function (viewerUserId = null, isViewerAdmin = false) {
  const obj = this.toObject();

  // If viewer is owner or admin, keep full details
  const isOwner = viewerUserId && obj.ownerId && obj.ownerId.toString() === viewerUserId.toString();
  if (isOwner || isViewerAdmin) {
    return obj;
  }

  // Otherwise sanitize phone and email if not allowed
  if (obj.contact) {
    if (!obj.contact.showPhone) {
      delete obj.contact.phone;
    }
    if (!obj.contact.showEmail) {
      delete obj.contact.email;
    }
  }

  return obj;
};

export const Property = mongoose.model('Property', propertySchema);
export default Property;
