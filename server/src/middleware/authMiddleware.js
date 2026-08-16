import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { apiResponse } from '../utils/apiResponse.js';

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch user context from db (excluding password select)
      req.user = await User.findById(decoded.id);

      if (!req.user) {
        return apiResponse.error(res, 'Not authorized, user profile not found', [], 401);
      }

      next();
    } catch (error) {
      console.error('JWT Token Verification Error:', error.message);
      return apiResponse.error(res, 'Not authorized, token verification failed', [], 401);
    }
  }

  if (!token) {
    return apiResponse.error(res, 'Not authorized, no token provided', [], 401);
  }
};

export default protect;
