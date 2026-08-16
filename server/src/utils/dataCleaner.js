/**
 * Data Cleaner Utility
 * Cleans rows, normalizes null values, and detects duplicates.
 */

export const cleanData = (rows) => {
  if (!rows || rows.length === 0) {
    return {
      cleanedRows: [],
      cleaningSummary: {
        totalRows: 0,
        totalColumns: 0,
        missingValues: 0,
        duplicateRows: 0,
        emptyColumns: 0,
        cleanedRows: 0,
        removedDuplicates: 0,
        columnsWithMissingValues: 0,
        status: 'completed'
      }
    };
  }

  // 1. Get original headers and trim them
  const rawHeaders = Object.keys(rows[0]);
  const trimmedHeaders = rawHeaders.map(h => h.trim());

  // Helper to normalize cell values
  const cleanAndNormalValues = (val) => {
    if (val === null || val === undefined) return '';
    const str = String(val).trim();
    const normalizedEmpties = ['', 'na', 'n/a', 'null', 'undefined', '-', '--'];
    if (normalizedEmpties.includes(str.toLowerCase())) {
      return '';
    }
    return str;
  };

  // 2. Clean rows & count missing values
  const processedRows = [];
  let missingValuesCount = 0;
  const colMissingCounts = {};
  trimmedHeaders.forEach(h => { colMissingCounts[h] = 0; });

  rows.forEach(row => {
    const cleanedRow = {};
    let isRowCompletelyEmpty = true;

    rawHeaders.forEach(rawH => {
      const trimmedH = rawH.trim();
      const val = cleanAndNormalValues(row[rawH]);
      cleanedRow[trimmedH] = val;
      if (val !== '') {
        isRowCompletelyEmpty = false;
      } else {
        missingValuesCount++;
        colMissingCounts[trimmedH]++;
      }
    });

    if (!isRowCompletelyEmpty) {
      processedRows.push(cleanedRow);
    }
  });

  // 3. Detect and remove duplicate rows
  const uniqueRows = [];
  const rowSignatures = new Set();
  let duplicateRowsCount = 0;

  processedRows.forEach(row => {
    // Generate a signature of values in the order of headers
    const signature = trimmedHeaders.map(h => row[h]).join('|||');
    if (rowSignatures.has(signature)) {
      duplicateRowsCount++;
    } else {
      rowSignatures.add(signature);
      uniqueRows.push(row);
    }
  });

  // 4. Count empty columns & columns with missing values
  let emptyColumnsCount = 0;
  let columnsWithMissingValuesCount = 0;
  
  trimmedHeaders.forEach(h => {
    // A column is empty if every row has a missing value for it
    if (colMissingCounts[h] === rows.length) {
      emptyColumnsCount++;
    }
    if (colMissingCounts[h] > 0) {
      columnsWithMissingValuesCount++;
    }
  });

  return {
    cleanedRows: uniqueRows,
    cleanedPreviewRows: uniqueRows.slice(0, 50),
    duplicateRows: duplicateRowsCount,
    removedDuplicates: duplicateRowsCount,
    emptyColumns: emptyColumnsCount,
    missingValues: missingValuesCount,
    columnsWithMissingValues: columnsWithMissingValuesCount
  };
};
