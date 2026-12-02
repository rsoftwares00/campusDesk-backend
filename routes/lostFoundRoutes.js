import express from 'express';
import {
  listLostFound,
  getMatches,
  createLostFound,
  updateLostFoundStatus,
  deleteLostFound,
} from '../controllers/lostFoundController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { uploadMedia } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', listLostFound);
router.get('/:id/matches', getMatches);
router.post('/', uploadMedia.single('attachment'), createLostFound);
router.patch('/:id/status', updateLostFoundStatus);
router.delete('/:id', deleteLostFound);

export default router;
