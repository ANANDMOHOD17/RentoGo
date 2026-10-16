import express from 'express';
import { geocode } from '../controllers/geocodeController.js';

const router = express.Router();

router.get('/', geocode);

export default router;
