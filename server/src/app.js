import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Import Route Groups
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import datasetRoutes from './routes/datasetRoutes.js';
import insightRoutes from './routes/insightRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import reportRoutes from './routes/reportRoutes.js';

// Import Error Handler Middleware
import errorMiddleware from './middleware/errorMiddleware.js';

// Load config
dotenv.config();

const app = express();

// Security: Disable x-powered-by banner
app.disable('x-powered-by');

// CORS Configuration: Support dynamic environment CLIENT_URL and local dev origins
const defaultAllowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174'
];

if (process.env.CLIENT_URL && !defaultAllowedOrigins.includes(process.env.CLIENT_URL)) {
  defaultAllowedOrigins.push(process.env.CLIENT_URL);
}

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl, or same-origin)
    if (!origin || defaultAllowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('CORS policy does not allow access from this origin'), false);
  },
  credentials: true
}));

// HTTP Request Logging in development
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Health / Status Base Route
app.get('/api', (req, res) => {
  res.json({
    status: 'success',
    message: 'InsightIQ API is running successfully'
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/datasets', datasetRoutes);
app.use('/api/insights', insightRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/reports', reportRoutes);

// Centralized error handler
app.use(errorMiddleware);

export default app;
