import express from 'express';
import {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyProperties,
  getFeaturedProperties,
  getCityStats
} from '../controllers/propertyController.js';
import { authenticateUser, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, getProperties);
router.get('/featured', optionalAuth, getFeaturedProperties);
router.get('/city-stats', getCityStats);
router.get('/mine', authenticateUser, getMyProperties);
router.get('/:id', optionalAuth, getPropertyById);
router.post('/', authenticateUser, createProperty);
router.patch('/:id', authenticateUser, updateProperty);
router.delete('/:id', authenticateUser, deleteProperty);

export default router;
