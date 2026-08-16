/**
 * Data Profiler Utility
 * Analyzes columns to produce statistical profiles.
 */

const detectColumnType = (values) => {
  const nonEmptyValues = values.filter(v => v !== null && v !== undefined && String(v).trim() !== '');
  if (nonEmptyValues.length === 0) return 'empty';
  
  let numberCount = 0;
  let dateCount = 0;
  let booleanCount = 0;

  nonEmptyValues.forEach(val => {
    const str = String(val).trim().toLowerCase();
    
    // Check boolean: true, false, yes, no, 0, 1
    if (str === 'true' || str === 'false' || str === 'yes' || str === 'no' || str === '0' || str === '1') {
      booleanCount++;
    }

    // Check number
    if (!isNaN(Number(str))) {
      numberCount++;
    }

    // Check date
    const dateTimestamp = Date.parse(val);
    if (!isNaN(dateTimestamp) && isNaN(Number(str)) && str.length > 5) {
      dateCount++;
    }
  });

  const total = nonEmptyValues.length;
  if (numberCount >= total * 0.5) {
    return 'number';
  }
  if (dateCount >= total * 0.5) {
    return 'date';
  }
  if (booleanCount >= total * 0.5) {
    return 'boolean';
  }
  return 'text';
};

export const profileData = (rows, columns) => {
  const totalRows = rows.length;
  const colNames = (columns && columns.length > 0)
    ? columns.map(c => typeof c === 'string' ? c : c.name)
    : (rows.length > 0 ? Object.keys(rows[0]) : []);

  let totalMissingValues = 0;

  const columnProfiles = colNames.map(colName => {
    let missingCount = 0;
    const allValues = [];
    const valueSet = new Set();
    const sampleValuesSet = new Set();

    rows.forEach(row => {
      const val = row[colName];
      const valStr = val !== null && val !== undefined ? String(val).trim() : '';

      if (valStr === '') {
        missingCount++;
      } else {
        allValues.push(val);
        valueSet.add(valStr);
        if (sampleValuesSet.size < 5) {
          sampleValuesSet.add(valStr);
        }
      }
    });

    totalMissingValues += missingCount;
    const missingPercentage = totalRows > 0 ? parseFloat(((missingCount / totalRows) * 100).toFixed(2)) : 0;
    const uniqueCount = valueSet.size;
    const sampleValues = Array.from(sampleValuesSet);

    // Detect column type from values
    const colType = detectColumnType(allValues);

    let min = null;
    let max = null;
    let average = null;

    if (colType === 'number') {
      const numValues = allValues
        .map(v => Number(v))
        .filter(n => !isNaN(n));

      if (numValues.length > 0) {
        min = Math.min(...numValues);
        max = Math.max(...numValues);
        const sum = numValues.reduce((acc, curr) => acc + curr, 0);
        average = parseFloat((sum / numValues.length).toFixed(2));
      }
    } else if (colType === 'date') {
      const dateValues = allValues
        .map(v => ({ raw: v, time: Date.parse(v) }))
        .filter(d => !isNaN(d.time));

      if (dateValues.length > 0) {
        dateValues.sort((a, b) => a.time - b.time);
        min = String(dateValues[0].raw);
        max = String(dateValues[dateValues.length - 1].raw);
      }
    }

    return {
      name: colName,
      type: colType,
      missingCount,
      missingPercentage,
      uniqueCount,
      sampleValues,
      min,
      max,
      average
    };
  });

  return {
    totalRows,
    totalColumns: colNames.length,
    columns: colNames,
    totalMissingValues,
    columnProfiles
  };
};
