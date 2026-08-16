import express from 'express';
import { sendChatMessage, getChatHistory } from '../controllers/chatController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth protection middleware
router.use(protect);

// POST /api/chat/:datasetId - Ask user question and get AI response
router.post('/:datasetId', sendChatMessage);

// GET /api/chat/:datasetId/history - Fetch chronological chat messages log
router.get('/:datasetId/history', getChatHistory);

export default router;
