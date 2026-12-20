import { apiResponse } from '../utils/apiResponse.js';

const errorMiddleware = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let errMessage = err.message || 'Internal Server Error';

  if (err.code === 11000) {
    statusCode = 400;
    errMessage = 'An account or record with this value already exists.';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    errMessage = Object.values(err.errors || {}).map(e => e.message).join(', ') || 'Validation failed';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    errMessage = 'Invalid resource identifier.';
  }

  const isProd = process.env.NODE_ENV === 'production';
  
  // In production, mask unhandled 500 internal errors to prevent leaking server details
  const message = (isProd && statusCode === 500) 
    ? 'Internal Server Error' 
    : errMessage;

  if (!isProd) {
    console.error(`[Error] ${statusCode} - ${err.message}`);
    if (err.stack) {
      console.error(err.stack);
    }
  }

  return apiResponse.error(
    res,
    message,
    isProd ? [] : { stack: err.stack },
    statusCode
  );
};

export default errorMiddleware;
