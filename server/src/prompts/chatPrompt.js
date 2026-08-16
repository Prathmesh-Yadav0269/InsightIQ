/**
 * Chat Prompt Helper
 * Constructs the prompt to answer user questions based on the dataset analysis.
 */
export const buildChatPrompt = (dataset, userQuestion, chatHistory = []) => {
  const context = {
    metadata: {
      fileName: dataset.originalName,
      fileType: dataset.fileType,
      fileSize: dataset.fileSize,
      totalRows: dataset.totalRows,
      totalColumns: dataset.totalColumns
    },
    datasetType: dataset.datasetType,
    dataQualityScore: dataset.dataQualityScore,
    cleaningSummary: dataset.cleaningSummary,
    columnProfiles: dataset.columnProfiles.map(col => ({
      name: col.name,
      type: col.type,
      missingCount: col.missingCount,
      missingPercentage: col.missingPercentage,
      uniqueCount: col.uniqueCount,
      sampleValues: col.sampleValues,
      min: col.min,
      max: col.max,
      average: col.average
    })),
    recommendedCharts: dataset.recommendedCharts,
    cleanedPreviewRows: dataset.cleanedPreviewRows
  };

  const formattedHistory = chatHistory
    .map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.message}`)
    .join('\n');

  return `You are a professional AI Operations Consultant sandbox. You are answering a business user's questions about their uploaded dataset.
Here is the dataset profiling and cleaning analysis summary from the database (do not attempt to recalculate counts or averages):

DATASET SUMMARY CONTEXT:
${JSON.stringify(context, null, 2)}

RECENT CHAT CONVERSATION HISTORY (if any):
${formattedHistory}

USER QUESTION:
"${userQuestion}"

COMMANDER INSTRUCTIONS (Strict Hallucination Control):
1. Base your answer ONLY on the provided dataset summary context and the cleaned preview rows.
2. If the user's question asks for business facts, predictions, rows, or details that are not available in the provided context, you MUST set the "answer" field to:
   "I cannot determine this from the uploaded dataset."
3. Do NOT invent data rows, fields, averages, or operational facts.
4. Keep the answer clear, professional, and business-focused.
5. The output MUST be a valid JSON object ONLY. Do NOT wrap the JSON in markdown code blocks like \`\`\`json ... \`\`\`. Do NOT include any conversational introduction, explanation, or trailing text.

Expected JSON output format:
{
  "answer": "Your clear, direct answer to the user's question. If details are missing, return 'I cannot determine this from the uploaded dataset.'",
  "evidence": [
    "Evidence point citing data average, count, range, or specific column from context",
    "Evidence point 2 (if applicable)"
  ],
  "limitations": "Description of any data limitations preventing a more detailed analysis, or write '' if none."
}

Ensure the response contains only the JSON object structure.`;
};
export default buildChatPrompt;
