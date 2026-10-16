import express from 'express';
import { uploadMiddleware, processUploads } from '../services/imageService.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticateUser, uploadMiddleware.array('images', 10), async (req, res, next) => {
  try {
    const images = await processUploads(req.files, req);
    return res.json({
      success: true,
      data: images
    });
  } catch (error) {
    next(error);
  }
});

export default router;
