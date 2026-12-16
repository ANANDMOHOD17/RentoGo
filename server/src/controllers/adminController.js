import Property from '../models/Property.js';
import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';
import ImportBatch from '../models/ImportBatch.js';
import { propertyCreateSchema } from '../validators/schemas.js';

export const getModerationQueue = async (req, res, next) => {
  try {
    const { status = 'pending', page = 1, limit = 20 } = req.query;

    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }

    const skip = (safePage - 1) * safeLimit;

    const [properties, total] = await Promise.all([
      Property.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit)
        .populate('ownerId', 'name email phone role'),
      Property.countDocuments(filter)
    ]);

    return res.json({
      success: true,
      data: properties,
      meta: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const approveProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        error: { code: 'PROPERTY_NOT_FOUND', message: 'Property not found' }
      });
    }

    property.status = 'approved';
    property.rejectionReason = null;
    await property.save();

    await AuditLog.create({
      actorId: req.user._id,
      action: 'approve_property',
      targetId: property._id,
      meta: { title: property.title, city: property.city }
    });

    return res.json({
      success: true,
      data: { message: 'Property approved successfully', property }
    });
  } catch (error) {
    next(error);
  }
};

export const rejectProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!reason || typeof reason !== 'string' || reason.trim().length < 5) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'REJECTION_REASON_REQUIRED',
          message: 'A clear rejection reason of at least 5 characters is required'
        }
      });
    }

    const property = await Property.findById(id);
    if (!property) {
      return res.status(404).json({
        success: false,
        error: { code: 'PROPERTY_NOT_FOUND', message: 'Property not found' }
      });
    }

    property.status = 'rejected';
    property.rejectionReason = reason.trim();
    await property.save();

    await AuditLog.create({
      actorId: req.user._id,
      action: 'reject_property',
      targetId: property._id,
      meta: { title: property.title, reason: property.rejectionReason }
    });

    return res.json({
      success: true,
      data: { message: 'Property rejected with feedback', property }
    });
  } catch (error) {
    next(error);
  }
};

export const toggleVerification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        error: { code: 'PROPERTY_NOT_FOUND', message: 'Property not found' }
      });
    }

    const newVerification = property.verification === 'verified' ? 'unverified' : 'verified';
    property.verification = newVerification;
    property.verifiedAt = newVerification === 'verified' ? new Date() : null;
    property.verifiedBy = newVerification === 'verified' ? req.user._id : null;
    await property.save();

    await AuditLog.create({
      actorId: req.user._id,
      action: 'verify_property',
      targetId: property._id,
      meta: { verification: newVerification }
    });

    return res.json({
      success: true,
      data: { message: `Property verification set to ${newVerification}`, property }
    });
  } catch (error) {
    next(error);
  }
};

export const toggleFeatured = async (req, res, next) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        error: { code: 'PROPERTY_NOT_FOUND', message: 'Property not found' }
      });
    }

    property.featured = !property.featured;
    await property.save();

    await AuditLog.create({
      actorId: req.user._id,
      action: 'feature_property',
      targetId: property._id,
      meta: { featured: property.featured }
    });

    return res.json({
      success: true,
      data: { message: `Featured status updated to ${property.featured}`, property }
    });
  } catch (error) {
    next(error);
  }
};

export const importDataset = async (req, res, next) => {
  try {
    const { items, licenseNote, sourceProvider = 'Authorized Dataset', defaultStatus = 'approved' } = req.body;

    if (!licenseNote || typeof licenseNote !== 'string' || licenseNote.trim().length < 5) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'LICENSE_NOTE_REQUIRED',
          message: 'An explicit license note or attribution source is mandatory for dataset imports (PRD Section 5.4)'
        }
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'ITEMS_REQUIRED',
          message: 'An array of items to import is required'
        }
      });
    }

    const counts = { total: items.length, imported: 0, skipped: 0, failed: 0 };
    const rowErrors = [];
    const validDocuments = [];

    for (let i = 0; i < items.length; i++) {
      const raw = items[i];
      try {
        // Validation using Zod
        const parsed = propertyCreateSchema.parse(raw);

        let location = undefined;
        if (typeof parsed.longitude === 'number' && typeof parsed.latitude === 'number') {
          location = {
            type: 'Point',
            coordinates: [parsed.longitude, parsed.latitude]
          };
        }

        validDocuments.push({
          ...parsed,
          location,
          ownerId: req.user._id,
          source: 'imported_licensed',
          sourceProvider,
          externalId: raw.externalId || `import-${Date.now()}-${i}`,
          status: defaultStatus === 'pending' ? 'pending' : 'approved',
          verification: 'verified',
          verifiedAt: new Date(),
          verifiedBy: req.user._id
        });
      } catch (valErr) {
        counts.failed++;
        rowErrors.push({
          row: i + 1,
          identifier: raw.title || `Row ${i + 1}`,
          reason: valErr.errors ? valErr.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ') : valErr.message
        });
      }
    }

    if (validDocuments.length > 0) {
      const inserted = await Property.insertMany(validDocuments, { ordered: false });
      counts.imported = inserted.length;
    }

    const batch = await ImportBatch.create({
      adminId: req.user._id,
      filename: req.body.filename || 'import.json',
      licenseNote,
      sourceProvider,
      counts,
      errorDetails: rowErrors
    });

    await AuditLog.create({
      actorId: req.user._id,
      action: 'import_dataset',
      meta: { batchId: batch._id, counts, licenseNote }
    });

    return res.json({
      success: true,
      data: {
        batchId: batch._id,
        counts,
        errors: rowErrors
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('actorId', 'name email role');

    return res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 }).limit(100);
    return res.json({
      success: true,
      data: users
    });
  } catch (error) {
    next(error);
  }
};
