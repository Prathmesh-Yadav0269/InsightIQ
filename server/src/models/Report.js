import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    dataset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Dataset',
      required: true
    },
    insight: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AIInsight',
      required: true
    },
    reportTitle: {
      type: String,
      required: true
    },
    fileName: {
      type: String,
      required: true
    },
    filePath: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['generated', 'failed'],
      default: 'generated'
    },
    errorMessage: {
      type: String,
      default: ''
    },
    generatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Index reports by dataset and user for fast lookup
reportSchema.index({ dataset: 1, user: 1, createdAt: -1 });

const Report = mongoose.model('Report', reportSchema);

export default Report;
