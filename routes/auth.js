import express from 'express';
import { login, getMe } from '../controllers/authController.js';
import { auth } from '../middleware/auth.js';
import { adminLoginValidation, handleValidationErrors } from '../middleware/validation.js';

const router = express.Router();

router.post(
  '/login',
  adminLoginValidation,
  handleValidationErrors,
  login
);

router.get('/me', auth, getMe);

export default router;
