import express from 'express';
import { generateAIInsights, getAIInsights } from '../controllers/insightController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth protection middleware
router.use(protect);

// POST /api/insights/:datasetId/generate - Generate operations insights
router.post('/:datasetId/generate', generateAIInsights);

// GET /api/insights/:datasetId - Fetch saved operations insights
router.get('/:datasetId', getAIInsights);

export default router;
