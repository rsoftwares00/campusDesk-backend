import express from 'express';
import {
  listConversations,
  getMessages,
  sendMessage,
} from '../controllers/chatController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { uploadMedia } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/conversations', listConversations);
router.get('/messages/:conversationId', getMessages);
router.post('/messages', uploadMedia.single('attachment'), sendMessage);

export default router;
