import express from 'express';
import { createLead, getLeads } from '../controllers/leads';
import { protect, authorize } from '../middleware/auth';

const router = express.Router();

router.post('/', createLead);
router.get('/', protect, authorize('admin'), getLeads);

export default router;