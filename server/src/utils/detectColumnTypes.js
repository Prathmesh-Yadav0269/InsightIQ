export const detectColumnTypes = (rows, headers) => {
  return headers.map(header => {
    let detectedType = 'empty';
    
    // Sample cells for this column (up to 100 non-empty values)
    const sampleValues = rows
      .map(row => row[header])
      .filter(val => val !== null && val !== undefined && String(val).trim() !== '')
      .slice(0, 100);

    if (sampleValues.length > 0) {
      const typeMatches = sampleValues.map(val => {
        const str = String(val).trim().toLowerCase();
        
        // 1. Check Boolean
        if (str === 'true' || str === 'false' || str === 'yes' || str === 'no') {
          return 'boolean';
        }
        
        // 2. Check Number
        // Ensure it doesn't match empty string and is a valid number
        if (str !== '' && !isNaN(Number(str))) {
          return 'number';
        }
        
        // 3. Check Date
        // Ignore single digits or short strings that parse as timestamp but are really just numbers
        const dateTimestamp = Date.parse(val);
        if (!isNaN(dateTimestamp) && isNaN(Number(val)) && val.length > 5) {
          return 'date';
        }
        
        return 'text';
      });

      // Find the most frequent type matching in sample cells
      const typeCounts = {};
      typeMatches.forEach(t => {
        typeCounts[t] = (typeCounts[t] || 0) + 1;
      });

      // Find the dominant type (has > 50% majority, fallback to text)
      let dominantType = 'text';
      let maxCount = 0;
      
      Object.keys(typeCounts).forEach(type => {
        if (typeCounts[type] > maxCount) {
          maxCount = typeCounts[type];
          dominantType = type;
        }
      });
      
      // If dominant is 50%+ of sampled items, set it, else text
      if (maxCount >= sampleValues.length * 0.5) {
        detectedType = dominantType;
      } else {
        detectedType = 'text';
      }
    }

    return {
      name: header,
      type: detectedType
    };
  });
};
