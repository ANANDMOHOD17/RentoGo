import { searchGeocode } from '../services/geocodingService.js';

export const geocode = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || typeof q !== 'string' || q.trim().length < 2) {
      return res.json({
        success: true,
        data: []
      });
    }

    const results = await searchGeocode(q);
    return res.json({
      success: true,
      data: results
    });
  } catch (error) {
    next(error);
  }
};
