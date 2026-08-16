import User from '../models/User.js';
import { apiResponse } from '../utils/apiResponse.js';

// @desc    Get user profile (Placeholder for future extensions)
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      return apiResponse.success(res, 'User profile data', {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      });
    } else {
      return apiResponse.error(res, 'User not found', [], 404);
    }
  } catch (error) {
    next(error);
  }
};
