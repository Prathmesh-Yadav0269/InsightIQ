import mongoose from 'mongoose';

const aiInsightSchema = new mongoose.Schema(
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
    executiveSummary: {
      type: String,
      default: ''
    },
    datasetUnderstanding: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    keyInsights: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        importance: { type: String, required: true }
      }
    ],
    detectedProblems: [
      {
        problem: { type: String, required: true },
        evidence: { type: String, required: true },
        priority: { type: String, required: true }
      }
    ],
    rootCauseAnalysis: [
      {
        issue: { type: String, required: true },
        possibleRootCause: { type: String, required: true },
        supportingEvidence: { type: String, required: true }
      }
    ],
    recommendations: [
      {
        action: { type: String, required: true },
        reason: { type: String, required: true },
        priority: { type: String, required: true },
        expectedImpact: { type: String, required: true }
      }
    ],
    managementFocus: {
      type: [String],
      default: []
    },
    limitations: {
      type: [String],
      default: []
    },
    modelUsed: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// One dataset should have latest saved AI insight
aiInsightSchema.index({ dataset: 1 }, { unique: true });

const AIInsight = mongoose.model('AIInsight', aiInsightSchema);

export default AIInsight;
