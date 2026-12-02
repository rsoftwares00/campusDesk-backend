import express from 'express';
import {
  listComplaints,
  createComplaint,
  updateComplaintStatus,
  deleteComplaint,
} from '../controllers/complaintController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/roleMiddleware.js';
import { uploadMedia } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', listComplaints);
router.post('/', uploadMedia.single('attachment'), createComplaint);
router.patch('/:id/status', authorizeRoles('admin', 'staff'), updateComplaintStatus);
router.delete('/:id', deleteComplaint);

export default router;
