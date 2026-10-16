import Favorite from '../models/Favorite.js';
import Property from '../models/Property.js';

export const getFavorites = async (req, res, next) => {
  try {
    const favorites = await Favorite.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate({
        path: 'propertyId',
        populate: { path: 'ownerId', select: 'name email phone' }
      });

    // Filter out favorites where property was deleted or removed
    const validProperties = favorites
      .filter((fav) => fav.propertyId && fav.propertyId.status === 'approved')
      .map((fav) => fav.propertyId.toPublicJSON(req.user._id, req.user.role === 'admin'));

    return res.json({
      success: true,
      data: validProperties
    });
  } catch (error) {
    next(error);
  }
};

export const getFavoriteIds = async (req, res, next) => {
  try {
    const favorites = await Favorite.find({ userId: req.user._id }).select('propertyId');
    const ids = favorites.map((f) => f.propertyId.toString());

    return res.json({
      success: true,
      data: ids
    });
  } catch (error) {
    next(error);
  }
};

export const addFavorite = async (req, res, next) => {
  try {
    const { propertyId } = req.params;

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        error: { code: 'PROPERTY_NOT_FOUND', message: 'Property not found' }
      });
    }

    const favorite = await Favorite.findOneAndUpdate(
      { userId: req.user._id, propertyId },
      { userId: req.user._id, propertyId },
      { upsert: true, new: true }
    );

    return res.status(201).json({
      success: true,
      data: { message: 'Property saved to favorites', favoriteId: favorite._id }
    });
  } catch (error) {
    next(error);
  }
};

export const removeFavorite = async (req, res, next) => {
  try {
    const { propertyId } = req.params;

    await Favorite.findOneAndDelete({
      userId: req.user._id,
      propertyId
    });

    return res.json({
      success: true,
      data: { message: 'Property removed from favorites' }
    });
  } catch (error) {
    next(error);
  }
};
