import mongoose from 'mongoose';

const datasetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    storedName: {
      type: String,
      required: true
    },
    filePath: {
      type: String,
      required: true
    },
    fileType: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number,
      required: true
    },
    totalRows: {
      type: Number,
      default: 0
    },
    totalColumns: {
      type: Number,
      default: 0
    },
    columns: [
      {
        name: { type: String, required: true },
        type: { type: String, required: true }
      }
    ],
    previewRows: {
      type: [mongoose.Schema.Types.Mixed],
      default: []
    },
    status: {
      type: String,
      enum: ['uploaded', 'parsed', 'failed'],
      default: 'uploaded'
    },
    errorMessage: {
      type: String,
      default: ''
    },
    analysisStatus: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending'
    },
    datasetType: {
      name: { type: String, default: '' },
      confidence: { type: Number, default: 0 },
      matchedColumns: { type: [String], default: [] }
    },
    dataQualityScore: {
      type: Number,
      default: 100
    },
    cleaningSummary: {
      totalRows: { type: Number, default: 0 },
      totalColumns: { type: Number, default: 0 },
      missingValues: { type: Number, default: 0 },
      duplicateRows: { type: Number, default: 0 },
      emptyColumns: { type: Number, default: 0 },
      cleanedRows: { type: Number, default: 0 },
      removedDuplicates: { type: Number, default: 0 },
      columnsWithMissingValues: { type: Number, default: 0 },
      status: { type: String, default: 'pending' }
    },
    columnProfiles: [
      {
        name: { type: String, required: true },
        type: { type: String, required: true },
        missingCount: { type: Number, default: 0 },
        missingPercentage: { type: Number, default: 0 },
        uniqueCount: { type: Number, default: 0 },
        sampleValues: { type: [String], default: [] },
        min: { type: mongoose.Schema.Types.Mixed },
        max: { type: mongoose.Schema.Types.Mixed },
        average: { type: Number }
      }
    ],
    cleanedPreviewRows: {
      type: [mongoose.Schema.Types.Mixed],
      default: []
    },
    recommendedCharts: [
      {
        chartType: { type: String, required: true },
        title: { type: String, required: true },
        xAxis: { type: String, required: true },
        yAxis: { type: String, required: true },
        reason: { type: String, required: true }
      }
    ],
    analysisError: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

const Dataset = mongoose.model('Dataset', datasetSchema);

export default Dataset;
