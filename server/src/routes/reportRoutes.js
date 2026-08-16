import express from 'express';
import {
  generateReport,
  getReports,
  downloadReport,
  deleteReport
} from '../controllers/reportController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth protection middleware to all report routes
router.use(protect);

// POST /api/reports/:datasetId/generate - Generate executive PDF report
router.post('/:datasetId/generate', generateReport);

// GET /api/reports/:datasetId - List saved reports for a dataset
router.get('/:datasetId', getReports);

// GET /api/reports/download/:reportId - Download PDF report binary file
router.get('/download/:reportId', downloadReport);

// DELETE /api/reports/:reportId - Delete report metadata & file
router.delete('/:reportId', deleteReport);

export default router;
