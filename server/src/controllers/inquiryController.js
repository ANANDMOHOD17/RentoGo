import Inquiry from '../models/Inquiry.js';
import Property from '../models/Property.js';
import { inquiryCreateSchema } from '../validators/schemas.js';

export const createInquiry = async (req, res, next) => {
  try {
    const validatedData = inquiryCreateSchema.parse(req.body);

    const property = await Property.findById(validatedData.propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        error: { code: 'PROPERTY_NOT_FOUND', message: 'Target property not found' }
      });
    }

    const inquiry = await Inquiry.create({
      propertyId: property._id,
      ownerId: property.ownerId,
      senderUserId: req.user ? req.user._id : null,
      name: validatedData.name,
      email: validatedData.email,
      phone: validatedData.phone || null,
      message: validatedData.message,
      type: validatedData.type,
      preferredVisitDate: validatedData.preferredVisitDate ? new Date(validatedData.preferredVisitDate) : null,
      status: 'new'
    });

    return res.status(201).json({
      success: true,
      data: {
        message: 'Your inquiry has been submitted successfully to the property owner/agent.',
        inquiryId: inquiry._id
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getMySentInquiries = async (req, res, next) => {
  try {
    const inquiries = await Inquiry.find({ senderUserId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('propertyId', 'title city locality rent images');

    return res.json({
      success: true,
      data: inquiries
    });
  } catch (error) {
    next(error);
  }
};

export const getReceivedInquiries = async (req, res, next) => {
  try {
    const inquiries = await Inquiry.find({ ownerId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('propertyId', 'title city locality rent images');

    return res.json({
      success: true,
      data: inquiries
    });
  } catch (error) {
    next(error);
  }
};

export const updateInquiryStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['new', 'read', 'replied'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_STATUS', message: 'Status must be new, read, or replied' }
      });
    }

    const inquiry = await Inquiry.findById(id);
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Inquiry not found' }
      });
    }

    // Must be owner or admin
    if (inquiry.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Not authorized to modify this inquiry' }
      });
    }

    inquiry.status = status;
    await inquiry.save();

    return res.json({
      success: true,
      data: inquiry
    });
  } catch (error) {
    next(error);
  }
};
