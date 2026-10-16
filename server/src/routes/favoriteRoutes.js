import express from 'express';
import { getFavorites, getFavoriteIds, addFavorite, removeFavorite } from '../controllers/favoriteController.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateUser);

router.get('/', getFavorites);
router.get('/ids', getFavoriteIds);
router.post('/:propertyId', addFavorite);
router.delete('/:propertyId', removeFavorite);

export default router;
