/**
 * Dataset Type Detector Utility
 * Classifies datasets into Sales, HR, Inventory, Finance, Operations, or General Business.
 */

const CATEGORY_KEYWORDS = {
  'Sales Dataset': [
    'sales', 'revenue', 'profit', 'product', 'customer', 'region', 'order', 'quantity', 'price', 'discount', 'invoice'
  ],
  'HR Dataset': [
    'employee', 'salary', 'department', 'experience', 'attrition', 'joining', 'designation', 'performance', 'attendance', 'manager'
  ],
  'Inventory Dataset': [
    'stock', 'inventory', 'item', 'sku', 'supplier', 'reorder', 'warehouse', 'quantity', 'available', 'product'
  ],
  'Finance Dataset': [
    'expense', 'income', 'transaction', 'amount', 'balance', 'payment', 'invoice', 'cost', 'revenue', 'profit'
  ],
  'Operations Dataset': [
    'machine', 'production', 'downtime', 'defect', 'shift', 'operator', 'efficiency', 'maintenance', 'output'
  ]
};

export const detectDatasetType = (headers) => {
  if (!headers || headers.length === 0) {
    return {
      name: 'General Business Dataset',
      confidence: 50,
      matchedColumns: []
    };
  }

  const lowercaseHeaders = headers.map(h => String(h).trim().toLowerCase());
  const categoryMatches = [];

  Object.keys(CATEGORY_KEYWORDS).forEach(category => {
    const keywords = CATEGORY_KEYWORDS[category];
    const matchedColumns = [];

    lowercaseHeaders.forEach((header, index) => {
      const isMatch = keywords.some(keyword => header.includes(keyword));
      if (isMatch) {
        matchedColumns.push(headers[index]); // Save original header name
      }
    });

    categoryMatches.push({
      category,
      matchedColumns,
      matchCount: matchedColumns.length
    });
  });

  // Find category with maximum matchCount
  categoryMatches.sort((a, b) => b.matchCount - a.matchCount);
  const bestMatch = categoryMatches[0];

  if (bestMatch && bestMatch.matchCount > 0) {
    // Calculate confidence based on matched columns relative to max possible matches (clamped at 5 for scaling)
    const divisor = Math.max(1, Math.min(headers.length, 5));
    const confidence = Math.min(100, Math.max(50, Math.round((bestMatch.matchCount / divisor) * 100)));

    return {
      name: bestMatch.category,
      confidence,
      matchedColumns: bestMatch.matchedColumns
    };
  }

  return {
    name: 'General Business Dataset',
    confidence: 50,
    matchedColumns: []
  };
};
export default detectDatasetType;
