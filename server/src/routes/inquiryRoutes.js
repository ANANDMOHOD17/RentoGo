import express from 'express';
import {
  createInquiry,
  getMySentInquiries,
  getReceivedInquiries,
  updateInquiryStatus
} from '../controllers/inquiryController.js';
import { authenticateUser, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/', optionalAuth, createInquiry);
router.get('/mine', authenticateUser, getMySentInquiries);
router.get('/received', authenticateUser, getReceivedInquiries);
router.patch('/:id', authenticateUser, updateInquiryStatus);

export default router;
