import express from 'express';
import {
  listEvents,
  createEvent,
  listVolunteers,
  registerVolunteer,
  updateVolunteerStatus,
  deleteVolunteer,
} from '../controllers/volunteerController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/events', listEvents);
router.post('/events', authorizeRoles('admin'), createEvent);
router.get('/', listVolunteers);
router.post('/', registerVolunteer);
router.patch('/:id/status', authorizeRoles('admin'), updateVolunteerStatus);
router.delete('/:id', deleteVolunteer);

export default router;
