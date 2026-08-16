import Dataset from '../models/Dataset.js';
import AIInsight from '../models/AIInsight.js';
import { generateWithAI } from '../services/aiService.js';
import { buildInsightPrompt } from '../prompts/insightPrompt.js';
import { apiResponse } from '../utils/apiResponse.js';

// Safe JSON cleaning and parsing helper
const cleanAndParseJSON = (text) => {
  let cleanText = text.trim();
  
  // Remove markdown codeblock tags if they are present
  if (cleanText.startsWith('```')) {
    cleanText = cleanText.replace(/^```(json)?/i, '').replace(/```$/i, '').trim();
  }
  
  try {
    return JSON.parse(cleanText);
  } catch (err) {
    // Attempt regex extraction of the first JSON object if raw parsing failed
    const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (nestedErr) {
        throw new Error('Regex matched block is still not valid JSON');
      }
    }
    throw err;
  }
};

// @desc    Generate AI Insights
// @route   POST /api/insights/:datasetId/generate
// @access  Private
export const generateAIInsights = async (req, res, next) => {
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

    // Require Phase 4 analysis
    if (dataset.analysisStatus !== 'completed') {
      return apiResponse.error(res, 'Please analyze dataset before generating AI insights.', [], 400);
    }

    // Build context-specific prompt
    const prompt = buildInsightPrompt(dataset);

    try {
      // Execute primary/fallback generative AI sequence
      const result = await generateWithAI(prompt);
      const parsedJSON = cleanAndParseJSON(result.text);

      // Save or update in MongoDB (One dataset should have latest saved AI insight)
      const insight = await AIInsight.findOneAndUpdate(
        { dataset: dataset._id },
        {
          user: req.user._id,
          executiveSummary: parsedJSON.executiveSummary || '',
          datasetUnderstanding: parsedJSON.datasetUnderstanding || {},
          keyInsights: parsedJSON.keyInsights || [],
          detectedProblems: parsedJSON.detectedProblems || [],
          rootCauseAnalysis: parsedJSON.rootCauseAnalysis || [],
          recommendations: parsedJSON.recommendations || [],
          managementFocus: parsedJSON.managementFocus || [],
          limitations: parsedJSON.limitations || [],
          modelUsed: result.modelUsed
        },
        { upsert: true, new: true, runValidators: true }
      );

      return apiResponse.success(res, 'AI insights generated successfully', insight, 201);
    } catch (aiErr) {
      console.error('[INSIGHT CONTROLLER] AI Processing failed:', aiErr);
      // Return user-friendly message, hiding API specifics
      return apiResponse.error(res, 'AI service is temporarily unavailable. Please try again.', [], 503);
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get Saved AI Insights
// @route   GET /api/insights/:datasetId
// @access  Private
export const getAIInsights = async (req, res, next) => {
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

    // Find saved insights
    const insight = await AIInsight.findOne({ dataset: dataset._id });

    if (!insight) {
      return apiResponse.success(res, 'No AI insights generated yet.', null);
    }

    return apiResponse.success(res, 'AI insights retrieved successfully', insight);
  } catch (error) {
    next(error);
  }
};
