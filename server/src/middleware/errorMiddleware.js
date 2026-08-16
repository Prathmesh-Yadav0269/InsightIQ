import { apiResponse } from '../utils/apiResponse.js';

const errorMiddleware = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  const isProd = process.env.NODE_ENV === 'production';
  
  // In production, mask unhandled 500 internal errors to prevent leaking server details
  const message = (isProd && statusCode === 500) 
    ? 'Internal Server Error' 
    : (err.message || 'Internal Server Error');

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
