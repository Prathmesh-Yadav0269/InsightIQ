import express from 'express';
import { body } from 'express-validator';
import { register, login, getMe } from '../controllers/authController.js';
import protect from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';

const router = express.Router();

// Validation schema for User registration
const registerValidation = [
  body('fullName')
    .notEmpty()
    .withMessage('Full name is required')
    .trim(),
  body('email')
    .isEmail()
    .withMessage('Please specify a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
];

// Validation schema for User login
const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// POST /api/auth/register
router.post('/register', registerValidation, validateRequest, register);

// POST /api/auth/login
router.post('/login', loginValidation, validateRequest, login);

// GET /api/auth/me (Protected route)
router.get('/me', protect, getMe);

export default router;
