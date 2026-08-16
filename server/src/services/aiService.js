import { GoogleGenAI } from '@google/genai';

const generateWithTimeout = async (ai, model, prompt, timeoutMs = 25000) => {
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(`Timeout of ${timeoutMs}ms exceeded for model ${model}`));
    }, timeoutMs);
  });

  try {
    const apiPromise = ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    const result = await Promise.race([apiPromise, timeoutPromise]);
    return result;
  } finally {
    clearTimeout(timeoutId);
  }
};

/**
 * Generates text using Google AI API following a strict primary -> fallback -> backup chain.
 * @param {string} prompt - The prompt to send to the model.
 * @returns {Promise<{text: string, modelUsed: string}>}
 */
export const generateWithAI = async (prompt) => {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    throw new Error('Google AI API Key is missing. Please configure GOOGLE_AI_API_KEY in server/.env');
  }

  // Initialize official modern Google Gen AI SDK
  const ai = new GoogleGenAI({ apiKey });

  const models = [
    process.env.AI_MODEL_PRIMARY || 'gemma-4-31b-it',
    process.env.AI_MODEL_FALLBACK || 'gemma-4-26b-a4b-it',
    process.env.AI_MODEL_BACKUP || 'gemini-3.1-flash-lite'
  ];

  let lastError = null;

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    try {
      console.log(`[AI SERVICE] Attempting generation with model: ${model}...`);
      const response = await generateWithTimeout(ai, model, prompt, 25000);
      
      if (response && response.text) {
        return {
          text: response.text,
          modelUsed: model
        };
      }
      throw new Error(`Empty response returned from model ${model}`);
    } catch (err) {
      console.warn(`[AI SERVICE] Model ${model} failed: ${err.message}`);
      lastError = err;
    }
  }

  throw new Error(`All AI models failed. Last error: ${lastError ? lastError.message : 'Unknown error'}`);
};
export default generateWithAI;
