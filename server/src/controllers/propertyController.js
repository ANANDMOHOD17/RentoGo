import Property from '../models/Property.js';
import { propertyCreateSchema, propertyUpdateSchema, propertyQuerySchema } from '../validators/schemas.js';

export const getProperties = async (req, res, next) => {
  try {
    const queryParams = propertyQuerySchema.parse(req.query);
    const {
      q,
      city,
      locality,
      postalCode,
      type,
      minRent,
      maxRent,
      bedrooms,
      bathrooms,
      furnishing,
      amenities,
      source,
      verified,
      bbox,
      sort,
      page,
      limit
    } = queryParams;

    // Filter by approved status for general public searches
    const filter = { status: 'approved' };

    // Text search (sanitize user input to prevent regex injection / ReDoS)
    const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    if (q) {
      const safeQ = escapeRegex(q.trim());
      filter.$or = [
        { title: { $regex: safeQ, $options: 'i' } },
        { locality: { $regex: safeQ, $options: 'i' } },
        { city: { $regex: safeQ, $options: 'i' } },
        { address: { $regex: safeQ, $options: 'i' } },
        { postalCode: { $regex: safeQ, $options: 'i' } }
      ];
    }

    if (city) {
      filter.city = { $regex: `^${escapeRegex(city.trim())}$`, $options: 'i' };
    }

    if (locality) {
      filter.locality = { $regex: escapeRegex(locality.trim()), $options: 'i' };
    }

    if (postalCode) {
      filter.postalCode = postalCode.trim();
    }

    if (type) {
      const types = type.split(',').map((t) => t.trim()).filter(Boolean);
      if (types.length === 1) {
        filter.propertyType = types[0];
      } else if (types.length > 1) {
        filter.propertyType = { $in: types };
      }
    }

    // Rent filter
    if (minRent !== undefined || maxRent !== undefined) {
      filter.rent = {};
      if (minRent !== undefined) filter.rent.$gte = minRent;
      if (maxRent !== undefined) filter.rent.$lte = maxRent;
    }

    // Bedrooms & Bathrooms
    if (bedrooms !== undefined) {
      filter.bedrooms = bedrooms;
    }
    if (bathrooms !== undefined) {
      filter.bathrooms = bathrooms;
    }

    // Furnishing
    if (furnishing) {
      filter.furnishing = furnishing;
    }

    // Amenities (all requested amenities must be present)
    if (amenities) {
      const amList = amenities.split(',').map((a) => a.trim()).filter(Boolean);
      if (amList.length > 0) {
        filter.amenities = { $all: amList };
      }
    }

    // Source
    if (source) {
      filter.source = source;
    }

    // Verification
    if (verified === 'true' || verified === 'verified') {
      filter.verification = 'verified';
    }

    // Bounding Box (west,south,east,north)
    if (bbox) {
      const parts = bbox.split(',').map((n) => parseFloat(n.trim()));
      if (parts.length === 4 && parts.every((n) => !isNaN(n))) {
        const [west, south, east, north] = parts;
        if (west < east && south < north) {
          filter.location = {
            $geoWithin: {
              $box: [
                [west, south],
                [east, north]
              ]
            }
          };
        }
      }
    }

    // Sorting
    let sortOptions = { createdAt: -1 };
    if (sort === 'rent_asc') {
      sortOptions = { rent: 1, createdAt: -1 };
    } else if (sort === 'rent_desc') {
      sortOptions = { rent: -1, createdAt: -1 };
    }

    // Pagination
    const skip = (page - 1) * limit;

    const [properties, total] = await Promise.all([
      Property.find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .populate('ownerId', 'name email phone role'),
      Property.countDocuments(filter)
    ]);

    const viewerUserId = req.user ? req.user._id : null;
    const isViewerAdmin = req.user && req.user.role === 'admin';

    const sanitizedData = properties.map((prop) => prop.toPublicJSON(viewerUserId, isViewerAdmin));

    return res.json({
      success: true,
      data: sanitizedData,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getPropertyById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id).populate('ownerId', 'name email phone role');

    if (!property) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'PROPERTY_NOT_FOUND',
          message: 'The requested rental listing could not be found'
        }
      });
    }

    const viewerUserId = req.user ? req.user._id : null;
    const isViewerAdmin = req.user && req.user.role === 'admin';
    const ownerIdVal = property.ownerId ? (property.ownerId._id || property.ownerId).toString() : null;
    const isOwner = Boolean(viewerUserId && ownerIdVal && ownerIdVal === viewerUserId.toString());

    // If listing is not approved, only owner or admin can view it
    if (property.status !== 'approved' && !isOwner && !isViewerAdmin) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'PROPERTY_NOT_AVAILABLE',
          message: 'This property listing is currently under review or unavailable'
        }
      });
    }

    return res.json({
      success: true,
      data: property.toPublicJSON(viewerUserId, isViewerAdmin, { includeMapLocation: false })
    });
  } catch (error) {
    next(error);
  }
};

export const createProperty = async (req, res, next) => {
  try {
    const validatedData = propertyCreateSchema.parse(req.body);

    // Build GeoJSON location if lat & lng provided
    let location = undefined;
    if (
      typeof validatedData.longitude === 'number' &&
      typeof validatedData.latitude === 'number'
    ) {
      location = {
        type: 'Point',
        coordinates: [validatedData.longitude, validatedData.latitude] // GeoJSON [lng, lat]
      };
    }

    const source = req.user.role === 'agent' ? 'agent_submitted' : 'owner_submitted';

    const property = await Property.create({
      ...validatedData,
      location,
      ownerId: req.user._id,
      source,
      status: 'pending', // Per ADD-5: New listing status = pending
      verification: 'unverified'
    });

    return res.status(201).json({
      success: true,
      data: property.toPublicJSON(req.user._id, req.user.role === 'admin')
    });
  } catch (error) {
    next(error);
  }
};

export const updateProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        error: { code: 'PROPERTY_NOT_FOUND', message: 'Property not found' }
      });
    }

    const isOwner = property.ownerId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'You are not authorized to update this listing' }
      });
    }

    const validatedData = propertyUpdateSchema.parse(req.body);

    if (
      typeof validatedData.longitude === 'number' &&
      typeof validatedData.latitude === 'number'
    ) {
      property.location = {
        type: 'Point',
        coordinates: [validatedData.longitude, validatedData.latitude]
      };
    }

    Object.assign(property, validatedData);

    // If an approved property was edited by an owner, re-trigger moderation
    if (isOwner && !isAdmin && property.status === 'approved') {
      property.status = 'pending';
    }

    await property.save();

    return res.json({
      success: true,
      data: property.toPublicJSON(req.user._id, isAdmin)
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        error: { code: 'PROPERTY_NOT_FOUND', message: 'Property not found' }
      });
    }

    const isOwner = property.ownerId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'You are not authorized to delete this listing' }
      });
    }

    // Soft delete or remove
    property.status = 'removed';
    await property.save();

    return res.json({
      success: true,
      data: { message: 'Property listing removed successfully' }
    });
  } catch (error) {
    next(error);
  }
};

export const getMyProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({
      ownerId: req.user._id,
      status: { $ne: 'removed' }
    }).sort({ createdAt: -1 });
    return res.json({
      success: true,
      data: properties.map((p) => p.toPublicJSON(req.user._id, true))
    });
  } catch (error) {
    next(error);
  }
};

export const getFeaturedProperties = async (req, res, next) => {
  try {
    let properties = await Property.find({ status: 'approved', featured: true })
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('ownerId', 'name email phone');

    // If few featured, fill with newest approved listings
    if (properties.length < 3) {
      const additional = await Property.find({
        status: 'approved',
        _id: { $nin: properties.map((p) => p._id) }
      })
        .sort({ createdAt: -1 })
        .limit(6 - properties.length)
        .populate('ownerId', 'name email phone');

      properties = [...properties, ...additional];
    }

    const viewerUserId = req.user ? req.user._id : null;
    const isViewerAdmin = req.user && req.user.role === 'admin';

    return res.json({
      success: true,
      data: properties.map((p) => p.toPublicJSON(viewerUserId, isViewerAdmin))
    });
  } catch (error) {
    next(error);
  }
};

export const getCityStats = async (req, res, next) => {
  try {
    const cities = ['Nagpur', 'Pune', 'Mumbai', 'Thane', 'Nashik', 'Chhatrapati Sambhajinagar'];

    const stats = await Property.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$city', count: { $sum: 1 }, minRent: { $min: '$rent' } } }
    ]);

    const result = cities.map((cityName) => {
      const match = stats.find((s) => s._id && s._id.toLowerCase() === cityName.toLowerCase());
      return {
        city: cityName,
        count: match ? match.count : 0,
        minRent: match ? match.minRent : 0
      };
    });

    return res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};
