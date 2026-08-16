import { validationResult } from 'express-validator';
import { apiResponse } from '../utils/apiResponse.js';

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(err => ({
      field: err.path,
      message: err.msg
    }));
    return apiResponse.error(res, 'Validation Error', formattedErrors, 400);
  }
  next();
};

export default validateRequest;
