import fs from 'fs';
import path from 'path';
import Dataset from '../models/Dataset.js';
import { parseCsvFile } from '../utils/parseCsv.js';
import { parseExcelFile } from '../utils/parseExcel.js';
import { detectColumnTypes } from '../utils/detectColumnTypes.js';
import { apiResponse } from '../utils/apiResponse.js';

// Import Phase 4 Utilities
import { cleanData } from '../utils/dataCleaner.js';
import { profileData } from '../utils/dataProfiler.js';
import { detectDatasetType } from '../utils/datasetTypeDetector.js';
import { calculateQualityScore } from '../utils/qualityScore.js';
import { recommendCharts } from '../utils/chartRecommender.js';


// Helper to delete a file safely
const safelyDeleteFile = async (filePath) => {
  try {
    if (filePath && fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
    }
  } catch (err) {
    console.error(`Failed to delete file at ${filePath}:`, err.message);
  }
};

// @desc    Upload & Parse Dataset
// @route   POST /api/datasets/upload
// @access  Private
export const uploadDataset = async (req, res, next) => {
  if (!req.file) {
    return apiResponse.error(res, 'No dataset file was uploaded', [], 400);
  }

  const { path: filePath, originalname, filename, size } = req.file;
  const ext = path.extname(originalname).toLowerCase();
  const fileType = ext === '.csv' ? 'csv' : 'xlsx';

  try {
    let parsedRows = [];

    // 1. Parse File Content
    if (fileType === 'csv') {
      parsedRows = await parseCsvFile(filePath);
    } else {
      parsedRows = parseExcelFile(filePath);
    }

    if (parsedRows.length === 0) {
      await safelyDeleteFile(filePath);
      return apiResponse.error(res, 'The uploaded spreadsheet contains no data rows', [], 400);
    }

    // 2. Extract headers (keys from first row object)
    const headers = Object.keys(parsedRows[0]);
    if (headers.length === 0) {
      await safelyDeleteFile(filePath);
      return apiResponse.error(res, 'Could not detect column headers in the spreadsheet', [], 400);
    }

    // 3. Scan column keys and detect types
    const columns = detectColumnTypes(parsedRows, headers);

    // 4. Capture first 50 rows for quick preview
    const previewRows = parsedRows.slice(0, 50);

    // 5. Store metadata in database
    const dataset = await Dataset.create({
      user: req.user._id,
      originalName: originalname,
      storedName: filename,
      filePath,
      fileType,
      fileSize: size,
      totalRows: parsedRows.length,
      totalColumns: headers.length,
      columns,
      previewRows,
      status: 'parsed'
    });

    return apiResponse.success(
      res,
      'Dataset uploaded and parsed successfully',
      {
        datasetId: dataset._id,
        originalName: dataset.originalName,
        fileType: dataset.fileType,
        fileSize: dataset.fileSize,
        totalRows: dataset.totalRows,
        totalColumns: dataset.totalColumns,
        columns: dataset.columns,
        previewRows: dataset.previewRows
      },
      201
    );

  } catch (error) {
    // Delete file if parsing failed
    await safelyDeleteFile(filePath);
    next(error);
  }
};

// @desc    Get user's uploaded datasets list
// @route   GET /api/datasets
// @access  Private
export const getDatasets = async (req, res, next) => {
  try {
    const datasets = await Dataset.find({ user: req.user._id })
      .select('-previewRows') // Omit large preview structures
      .sort({ createdAt: -1 });

    return apiResponse.success(res, 'Datasets list retrieved successfully', datasets);
  } catch (error) {
    next(error);
  }
};

// @desc    Get dataset preview details
// @route   GET /api/datasets/:id/preview
// @access  Private
export const getDatasetPreview = async (req, res, next) => {
  try {
    const dataset = await Dataset.findById(req.params.id);

    if (!dataset) {
      return apiResponse.error(res, 'Dataset not found', [], 404);
    }

    // Validate ownership
    if (dataset.user.toString() !== req.user._id.toString()) {
      return apiResponse.error(res, 'Not authorized to access this dataset', [], 403);
    }

    return apiResponse.success(res, 'Dataset preview retrieved successfully', {
      datasetId: dataset._id,
      originalName: dataset.originalName,
      fileType: dataset.fileType,
      fileSize: dataset.fileSize,
      totalRows: dataset.totalRows,
      totalColumns: dataset.totalColumns,
      columns: dataset.columns,
      previewRows: dataset.previewRows,
      createdAt: dataset.createdAt
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete dataset
// @route   DELETE /api/datasets/:id
// @access  Private
export const deleteDataset = async (req, res, next) => {
  try {
    const dataset = await Dataset.findById(req.params.id);

    if (!dataset) {
      return apiResponse.error(res, 'Dataset not found', [], 404);
    }

    // Validate ownership
    if (dataset.user.toString() !== req.user._id.toString()) {
      return apiResponse.error(res, 'Not authorized to modify this dataset', [], 403);
    }

    // Delete the file from local storage
    await safelyDeleteFile(dataset.filePath);

    // Delete database document
    await Dataset.findByIdAndDelete(req.params.id);

    return apiResponse.success(res, 'Dataset deleted successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Analyze Dataset
// @route   POST /api/datasets/:id/analyze
// @access  Private
export const analyzeDataset = async (req, res, next) => {
  try {
    const dataset = await Dataset.findById(req.params.id);

    if (!dataset) {
      return apiResponse.error(res, 'Dataset not found', [], 404);
    }

    // Validate ownership
    if (dataset.user.toString() !== req.user._id.toString()) {
      return apiResponse.error(res, 'Not authorized to access this dataset', [], 403);
    }

    // Check if file exists on disk
    if (!fs.existsSync(dataset.filePath)) {
      dataset.analysisStatus = 'failed';
      dataset.analysisError = 'Original file not found on disk';
      await dataset.save();
      return apiResponse.error(res, 'Original dataset file was deleted or is missing from disk', [], 400);
    }

    // Set processing state
    dataset.analysisStatus = 'processing';
    await dataset.save();

    let parsedRows = [];
    try {
      // 1. Read and parse original file
      if (dataset.fileType === 'csv') {
        parsedRows = await parseCsvFile(dataset.filePath);
      } else {
        parsedRows = parseExcelFile(dataset.filePath);
      }

      if (parsedRows.length === 0) {
        throw new Error('No data rows found in the dataset file');
      }

      // 2. Run Data Cleaning Engine
      const {
        cleanedRows,
        cleanedPreviewRows,
        duplicateRows,
        removedDuplicates,
        emptyColumns,
        missingValues,
        columnsWithMissingValues
      } = cleanData(parsedRows);

      // 3. Run Data Profiling Engine
      const profileResult = profileData(cleanedRows, dataset.columns);
      const columnProfiles = profileResult.columnProfiles;

      // 4. Detect Dataset Type
      const headers = Object.keys(cleanedRows[0] || {});
      const datasetType = detectDatasetType(headers);

      // 5. Calculate Quality Score
      const qualityScoreResult = calculateQualityScore({
        totalRows: parsedRows.length,
        totalColumns: dataset.totalColumns,
        missingValues,
        duplicateRows,
        emptyColumns,
        columnProfiles
      });
      const dataQualityScore = qualityScoreResult.score;

      // 6. Generate Chart Recommendations
      const recommendedCharts = recommendCharts(columnProfiles, datasetType.name);

      // Update Dataset document
      dataset.analysisStatus = 'completed';
      dataset.datasetType = datasetType;
      dataset.dataQualityScore = dataQualityScore;
      dataset.cleaningSummary = {
        totalRows: parsedRows.length,
        totalColumns: dataset.totalColumns,
        missingValues,
        duplicateRows,
        emptyColumns,
        cleanedRows: cleanedRows.length,
        removedDuplicates,
        columnsWithMissingValues,
        status: 'completed'
      };
      dataset.columnProfiles = columnProfiles;
      dataset.cleanedPreviewRows = cleanedPreviewRows;
      dataset.recommendedCharts = recommendedCharts;
      dataset.analysisError = '';
      
      await dataset.save();

      return apiResponse.success(res, 'Dataset analysis completed successfully', {
        datasetId: dataset._id,
        analysisStatus: dataset.analysisStatus,
        datasetType: dataset.datasetType,
        dataQualityScore: dataset.dataQualityScore,
        cleaningSummary: dataset.cleaningSummary,
        columnProfiles: dataset.columnProfiles,
        cleanedPreviewRows: dataset.cleanedPreviewRows,
        recommendedCharts: dataset.recommendedCharts
      });

    } catch (err) {
      console.error('Dataset analysis process failed:', err);
      dataset.analysisStatus = 'failed';
      dataset.analysisError = err.message || 'Unknown analysis error';
      await dataset.save();

      return apiResponse.error(res, `Analysis failed: ${dataset.analysisError}`, [], 500);
    }

  } catch (error) {
    next(error);
  }
};

// @desc    Get Dataset Analysis Summary
// @route   GET /api/datasets/:id/summary
// @access  Private
export const getDatasetSummary = async (req, res, next) => {
  try {
    const dataset = await Dataset.findById(req.params.id);

    if (!dataset) {
      return apiResponse.error(res, 'Dataset not found', [], 404);
    }

    // Validate ownership
    if (dataset.user.toString() !== req.user._id.toString()) {
      return apiResponse.error(res, 'Not authorized to access this dataset', [], 403);
    }

    // Return the summary data
    return apiResponse.success(res, 'Dataset analysis summary retrieved successfully', {
      datasetId: dataset._id,
      originalName: dataset.originalName,
      fileType: dataset.fileType,
      fileSize: dataset.fileSize,
      totalRows: dataset.totalRows,
      totalColumns: dataset.totalColumns,
      columns: dataset.columns,
      previewRows: dataset.previewRows,
      createdAt: dataset.createdAt,
      analysisStatus: dataset.analysisStatus || 'pending',
      datasetType: dataset.datasetType,
      dataQualityScore: dataset.dataQualityScore,
      cleaningSummary: dataset.cleaningSummary,
      columnProfiles: dataset.columnProfiles,
      cleanedPreviewRows: dataset.cleanedPreviewRows,
      recommendedCharts: dataset.recommendedCharts,
      analysisError: dataset.analysisError
    });
  } catch (error) {
    next(error);
  }
};
