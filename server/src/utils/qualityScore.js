/**
 * Data Quality Score Utility
 * Computes a score between 0 and 100 representing data completeness and structure.
 */

export const calculateQualityScore = ({
  totalRows,
  totalColumns,
  missingValues,
  duplicateRows,
  emptyColumns,
  columnProfiles
}) => {
  if (totalRows === 0 || totalColumns === 0) {
    return { score: 0, label: 'Poor' };
  }

  let score = 100;

  // 1. Missing Values Deduction
  // Calculate total cells count
  const totalCells = totalRows * totalColumns;
  const missingPercentage = (missingValues / totalCells) * 100;
  // Deduct 1.5 points for each percentage point of missing values
  score -= missingPercentage * 1.5;

  // 2. Duplicate Rows Deduction
  const duplicatePercentage = (duplicateRows / totalRows) * 100;
  // Deduct 1.0 point for each percentage point of duplicate rows
  score -= duplicatePercentage * 1.0;

  // 3. Completely Empty Columns Deduction
  // Deduct 15 points for each completely empty column
  score -= emptyColumns * 15;

  // 4. Untyped/Empty Column Profile Deduction
  if (columnProfiles && columnProfiles.length > 0) {
    let untypedColumns = 0;
    columnProfiles.forEach(col => {
      if (col.type === 'empty') {
        untypedColumns++;
      }
    });
    // Deduct 10 points for each untyped/empty column
    score -= untypedColumns * 10;
  }

  // Ensure score is clamped between 0 and 100
  const finalScore = Math.max(0, Math.min(100, Math.round(score)));

  let label = 'Poor';
  if (finalScore >= 85) {
    label = 'Excellent';
  } else if (finalScore >= 70) {
    label = 'Good';
  } else if (finalScore >= 50) {
    label = 'Needs Attention';
  }

  return {
    score: finalScore,
    label
  };
};

export default calculateQualityScore;
