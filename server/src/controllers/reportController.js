import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import Dataset from '../models/Dataset.js';
import AIInsight from '../models/AIInsight.js';
import Report from '../models/Report.js';
import { generatePDFReport } from '../utils/pdfReportGenerator.js';
import { apiResponse } from '../utils/apiResponse.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPORTS_DIR = path.resolve(__dirname, '../../reports');

// Ensure reports storage folder exists
if (!fs.existsSync(REPORTS_DIR)) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
}

// @desc    Generate Executive PDF Report for a Dataset
// @route   POST /api/reports/:datasetId/generate
// @access  Private
export const generateReport = async (req, res, next) => {
  try {
    const { datasetId } = req.params;
    const dataset = await Dataset.findById(datasetId);

    if (!dataset) {
      return apiResponse.error(res, 'Dataset not found', [], 404);
    }

    // Validate ownership
    if (dataset.user.toString() !== req.user._id.toString()) {
      return apiResponse.error(res, 'Not authorized to access this dataset', [], 403);
    }

    // Require Phase 4 analysis completion
    if (dataset.analysisStatus !== 'completed') {
      return apiResponse.error(res, 'Analyze dataset before generating report.', [], 400);
    }

    // Require Phase 5 AI insights
    const aiInsight = await AIInsight.findOne({ dataset: dataset._id, user: req.user._id });
    if (!aiInsight) {
      return apiResponse.error(res, 'Generate AI insights before creating the executive report.', [], 400);
    }

    // Create unique, clean sanitized filename
    const sanitizedBase = dataset.originalName
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_');
    const timestamp = Date.now();
    const fileName = `InsightIQ_Report_${sanitizedBase}_${timestamp}.pdf`;
    const filePath = path.join(REPORTS_DIR, fileName);

    try {
      // Execute PDF Kit Generation
      const { fileSize } = await generatePDFReport(dataset, aiInsight, filePath);

      // Save Report metadata in MongoDB
      const report = await Report.create({
        user: req.user._id,
        dataset: dataset._id,
        insight: aiInsight._id,
        reportTitle: `Executive Analysis Report - ${dataset.originalName}`,
        fileName,
        filePath,
        fileSize,
        status: 'generated',
        generatedAt: new Date()
      });

      return apiResponse.success(
        res,
        'Report generated successfully',
        {
          reportId: report._id,
          reportTitle: report.reportTitle,
          fileName: report.fileName,
          fileSize: report.fileSize,
          generatedAt: report.generatedAt,
          downloadUrl: `/api/reports/download/${report._id}`
        },
        201
      );
    } catch (genError) {
      console.error('[REPORT CONTROLLER] PDF Generation failed:', genError);
      
      // Cleanup broken partial file if created
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch (e) {}
      }

      return apiResponse.error(res, 'Failed to generate PDF report. Please try again.', [], 500);
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get All Generated Reports for a Dataset
// @route   GET /api/reports/:datasetId
// @access  Private
export const getReports = async (req, res, next) => {
  try {
    const { datasetId } = req.params;
    const dataset = await Dataset.findById(datasetId);

    if (!dataset) {
      return apiResponse.error(res, 'Dataset not found', [], 404);
    }

    // Validate ownership
    if (dataset.user.toString() !== req.user._id.toString()) {
      return apiResponse.error(res, 'Not authorized to access this dataset', [], 403);
    }

    // Fetch reports belonging only to this dataset and user
    const reports = await Report.find({ dataset: datasetId, user: req.user._id })
      .sort({ createdAt: -1 })
      .select('-filePath'); // Never expose raw server filesystem paths to clients

    const safeReports = reports.map((r) => ({
      reportId: r._id,
      _id: r._id,
      reportTitle: r.reportTitle,
      fileName: r.fileName,
      fileSize: r.fileSize,
      status: r.status,
      generatedAt: r.generatedAt,
      createdAt: r.createdAt,
      downloadUrl: `/api/reports/download/${r._id}`
    }));

    return apiResponse.success(res, 'Reports retrieved successfully', safeReports);
  } catch (error) {
    next(error);
  }
};

// @desc    Download PDF Report File
// @route   GET /api/reports/download/:reportId
// @access  Private
export const downloadReport = async (req, res, next) => {
  try {
    const { reportId } = req.params;
    const report = await Report.findById(reportId);

    if (!report) {
      return apiResponse.error(res, 'Report not found', [], 404);
    }

    // Validate ownership
    if (report.user.toString() !== req.user._id.toString()) {
      return apiResponse.error(res, 'Not authorized to download this report', [], 403);
    }

    // Check physical file exists on disk
    if (!fs.existsSync(report.filePath)) {
      return apiResponse.error(res, 'Report file is missing from server storage.', [], 404);
    }

    // Stream download attachment safely
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${report.fileName}"`);
    
    const fileStream = fs.createReadStream(report.filePath);
    fileStream.pipe(res);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete Report Record and PDF File
// @route   DELETE /api/reports/:reportId
// @access  Private
export const deleteReport = async (req, res, next) => {
  try {
    const { reportId } = req.params;
    const report = await Report.findById(reportId);

    if (!report) {
      return apiResponse.error(res, 'Report not found', [], 404);
    }

    // Validate ownership
    if (report.user.toString() !== req.user._id.toString()) {
      return apiResponse.error(res, 'Not authorized to delete this report', [], 403);
    }

    // Remove file from disk if present
    if (fs.existsSync(report.filePath)) {
      try {
        fs.unlinkSync(report.filePath);
      } catch (err) {
        console.warn(`[REPORT CONTROLLER] Could not unlink ${report.filePath}:`, err);
      }
    }

    // Remove document from MongoDB
    await Report.findByIdAndDelete(reportId);

    return apiResponse.success(res, 'Report deleted successfully', { reportId });
  } catch (error) {
    next(error);
  }
};
