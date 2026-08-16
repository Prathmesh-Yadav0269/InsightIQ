import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import { apiResponse } from '../utils/apiResponse.js';

// Strict email format validation regex
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  const { fullName, email, password } = req.body;

  try {
    // 1. Validation: Required fields
    if (!fullName || !email || !password) {
      return apiResponse.error(res, 'Full name, email address, and password are required', [], 400);
    }

    const trimmedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      return apiResponse.error(res, 'Full name must be at least 2 characters long', [], 400);
    }

    // 2. Validation: Strict email format
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return apiResponse.error(res, 'Please provide a valid email address', [], 400);
    }

    // 3. Validation: Password strength (minimum 8 characters)
    if (password.length < 8) {
      return apiResponse.error(res, 'Password must be at least 8 characters long', [], 400);
    }

    // 4. Check for duplicate registered email
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return apiResponse.error(res, 'An account with this email already exists.', [], 400);
    }

    // 5. Create user (password is automatically hashed by Mongoose pre-save hook)
    const user = await User.create({
      fullName: trimmedName,
      email: normalizedEmail,
      password
    });

    if (user) {
      const token = generateToken(user._id);
      return apiResponse.success(
        res,
        'User registered successfully',
        {
          _id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          token
        },
        201
      );
    } else {
      return apiResponse.error(res, 'Invalid user credentials provided', [], 400);
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return apiResponse.error(res, 'Please provide email and password', [], 400);
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user and explicitly select password field
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    
    // Generic failure message to prevent user enumeration
    if (!user) {
      return apiResponse.error(res, 'Invalid email or password', [], 401);
    }

    // Compare input password with hashed db password using bcrypt
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return apiResponse.error(res, 'Invalid email or password', [], 401);
    }

    const token = generateToken(user._id);

    return apiResponse.success(res, 'Login successful', {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      token
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    if (!req.user) {
      return apiResponse.error(res, 'Not authorized, profile session missing', [], 401);
    }

    return apiResponse.success(res, 'User profile retrieved successfully', {
      _id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      role: req.user.role
    });
  } catch (error) {
    next(error);
  }
};
