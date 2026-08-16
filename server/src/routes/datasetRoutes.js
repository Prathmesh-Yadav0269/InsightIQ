import express from 'express';
import {
  uploadDataset,
  getDatasets,
  getDatasetPreview,
  deleteDataset,
  analyzeDataset,
  getDatasetSummary
} from '../controllers/datasetController.js';
import protect from '../middleware/authMiddleware.js';
import { handleUpload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Apply auth middleware to all dataset routes
router.use(protect);

// POST /api/datasets/upload - Upload and parse file
router.post('/upload', handleUpload, uploadDataset);

// GET /api/datasets - List user's datasets
router.get('/', getDatasets);

// GET /api/datasets/:id/preview - Get single dataset preview
router.get('/:id/preview', getDatasetPreview);

// POST /api/datasets/:id/analyze - Run cleaning and profiling analysis
router.post('/:id/analyze', analyzeDataset);

// GET /api/datasets/:id/summary - Fetch analysis summary results
router.get('/:id/summary', getDatasetSummary);

// DELETE /api/datasets/:id - Remove dataset document & file
router.delete('/:id', deleteDataset);

export default router;
