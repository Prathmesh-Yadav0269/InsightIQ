/**
 * Insight Prompt Helper
 * Constructs the prompt for generating comprehensive business insights from dataset analysis.
 */
export const buildInsightPrompt = (dataset) => {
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

  return `You are a professional AI Operations Consultant. You are analyzing a dataset uploaded by a business user.
Here is the complete pre-calculated dataset profiling and cleaning analysis summary from the database (do not attempt to recalculate counts or averages):

DATASET METADATA & CLEANING ANALYSIS:
${JSON.stringify(context, null, 2)}

COMMANDER INSTRUCTIONS (Strict Hallucination Control):
1. Analyze the provided summary context and generate a professional business diagnosis.
2. Use ONLY the provided dataset details. Do NOT invent rows, columns, counts, or values. Do NOT assume any business facts or financial impacts unless explicitly stated or directly inferred from the averages/ranges.
3. If an answer or insight cannot be determined from this summary, document this in the "limitations" or say "I cannot determine this from the uploaded dataset."
4. The output MUST be a valid JSON object ONLY. Do NOT wrap the JSON in markdown code blocks like \`\`\`json ... \`\`\`. Do NOT include any conversational introduction, explanation, or trailing text.

Expected JSON output schema:
{
  "executiveSummary": "A short, professional business-level summary of the dataset findings.",
  "datasetUnderstanding": {
    "datasetType": "The detected dataset category (e.g. Sales Dataset, HR Dataset, etc.)",
    "dataQualityComment": "Brief summary of quality findings (missing density, duplicate rows, schema completeness)."
  },
  "keyInsights": [
    {
      "title": "Title of insight",
      "description": "Elaborated insight description summarizing trend or significance",
      "importance": "High/Medium/Low"
    }
  ],
  "detectedProblems": [
    {
      "problem": "Operational issue or anomaly found",
      "evidence": "Evidence citing specific column averages, ranges, or missing value counts",
      "priority": "High/Medium/Low"
    }
  ],
  "rootCauseAnalysis": [
    {
      "issue": "Identified operational gap",
      "possibleRootCause": "Reasonable root cause based on data correlations",
      "supportingEvidence": "Evidence from column profiles or sample ranges"
    }
  ],
  "recommendations": [
    {
      "action": "Prescriptive, actionable management recommendation",
      "reason": "Why this action corrects the problem",
      "priority": "High/Medium/Low",
      "expectedImpact": "Qualitative estimation of business margins/operations improvement"
    }
  ],
  "managementFocus": [
    "Priority point 1",
    "Priority point 2",
    "Priority point 3"
  ],
  "limitations": [
    "What cannot be concluded from this specific dataset (e.g., missing longitudinal metrics, missing margins, etc.)"
  ]
}

Ensure the response contains only the JSON object structure.`;
};
export default buildInsightPrompt;
