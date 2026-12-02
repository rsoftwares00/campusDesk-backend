import express from 'express';
import {
  getBootstrapStatus,
  bootstrapAdmin,
  register,
  login,
  getSession,
  logout,
  getMe,
  updateProfile,
  updatePassword,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { uploadMedia } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.get('/bootstrap-status', getBootstrapStatus);
router.post('/bootstrap-admin', bootstrapAdmin);
router.post('/register', register);
router.post('/login', login);
router.get('/session', getSession);
router.post('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

router.get('/me', protect, getMe);
router.put('/profile', protect, uploadMedia.single('avatar'), updateProfile);
router.put('/password', protect, updatePassword);

export default router;
