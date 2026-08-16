import Dataset from '../models/Dataset.js';
import ChatMessage from '../models/ChatMessage.js';
import { generateWithAI } from '../services/aiService.js';
import { buildChatPrompt } from '../prompts/chatPrompt.js';
import { apiResponse } from '../utils/apiResponse.js';

// Safe JSON cleaning and parsing helper
const cleanAndParseJSON = (text) => {
  let cleanText = text.trim();
  
  if (cleanText.startsWith('```')) {
    cleanText = cleanText.replace(/^```(json)?/i, '').replace(/```$/i, '').trim();
  }
  
  try {
    return JSON.parse(cleanText);
  } catch (err) {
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

// @desc    Post Chat Message and generate AI reply
// @route   POST /api/chat/:datasetId
// @access  Private
export const sendChatMessage = async (req, res, next) => {
  try {
    const { datasetId } = req.params;
    const { message } = req.body;

    if (!message || message.trim() === '') {
      return apiResponse.error(res, 'Message is required', [], 400);
    }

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
      return apiResponse.error(res, 'Analyze dataset first before starting AI chat.', [], 400);
    }

    // Save user's question
    await ChatMessage.create({
      user: req.user._id,
      dataset: dataset._id,
      role: 'user',
      message: message.trim()
    });

    // Fetch recent message history (last 8 messages) for conversational flow
    const recentMessages = await ChatMessage.find({
      user: req.user._id,
      dataset: dataset._id
    })
      .sort({ createdAt: -1 })
      .limit(8);

    recentMessages.reverse();

    // Build context-specific chat prompt
    const prompt = buildChatPrompt(dataset, message.trim(), recentMessages);

    try {
      // Execute generative AI sequence
      const result = await generateWithAI(prompt);
      const parsedJSON = cleanAndParseJSON(result.text);

      // Save assistant's response in MongoDB
      const replyMessage = await ChatMessage.create({
        user: req.user._id,
        dataset: dataset._id,
        role: 'assistant',
        message: parsedJSON.answer || 'I cannot determine this from the uploaded dataset.',
        evidence: parsedJSON.evidence || [],
        limitations: parsedJSON.limitations || '',
        modelUsed: result.modelUsed
      });

      return apiResponse.success(res, 'Reply generated successfully', replyMessage, 201);
    } catch (aiErr) {
      console.error('[CHAT CONTROLLER] AI Processing failed:', aiErr);
      
      // Save a fallback assistant message to database to maintain chronological order
      const fallbackReply = await ChatMessage.create({
        user: req.user._id,
        dataset: dataset._id,
        role: 'assistant',
        message: 'AI service is temporarily unavailable. Please try again.',
        evidence: [],
        limitations: 'Generative AI timeout or API network failure.',
        modelUsed: 'none'
      });

      return apiResponse.success(res, 'Reply failed but logged', fallbackReply, 201);
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get Chat History
// @route   GET /api/chat/:datasetId/history
// @access  Private
export const getChatHistory = async (req, res, next) => {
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

    // Fetch and sort by createdAt ascending
    const history = await ChatMessage.find({
      user: req.user._id,
      dataset: dataset._id
    }).sort({ createdAt: 1 });

    return apiResponse.success(res, 'Chat history retrieved successfully', history);
  } catch (error) {
    next(error);
  }
};
