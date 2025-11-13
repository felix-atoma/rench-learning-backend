import express from 'express';
import {
  submitContactForm,
  getAllContacts,
  getContact,
  updateContactStatus,
  getStats
} from '../controllers/contactController.js';
import { auth, restrictTo } from '../middleware/auth.js';
import { contactValidation, handleValidationErrors } from '../middleware/validation.js';

const router = express.Router();

// Public route - contact form submission
router.post(
  '/submit',
  contactValidation,
  handleValidationErrors,
  submitContactForm
);

// Protected routes (Admin only)
router.use(auth);
router.use(restrictTo('admin', 'super-admin'));

router.get('/', getAllContacts);
router.get('/stats', getStats);
router.get('/:id', getContact);
router.patch('/:id', updateContactStatus);

export default router;
