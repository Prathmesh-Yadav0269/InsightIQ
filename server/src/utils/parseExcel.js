import XLSX from 'xlsx';

export const parseExcelFile = (filePath) => {
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  
  // Convert worksheet to raw array of arrays
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
  
  if (data.length === 0) {
    throw new Error('Spreadsheet is empty or has no rows');
  }

  // extract and sanitize headers from first row
  const rawHeaders = data[0];
  const headers = rawHeaders.map(h => h !== null && h !== undefined ? String(h).trim() : '');

  // Verify headers exist
  const hasHeaders = headers.some(h => h !== '');
  if (!hasHeaders) {
    throw new Error('Spreadsheet is missing header columns in the first row');
  }

  const results = [];

  // Parse remaining rows
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    let isEmpty = true;
    const rowObj = {};

    headers.forEach((header, colIndex) => {
      if (header) {
        const rawVal = row[colIndex];
        const val = rawVal !== null && rawVal !== undefined ? String(rawVal).trim() : '';
        rowObj[header] = val;
        
        if (val !== '') {
          isEmpty = false;
        }
      }
    });

    if (!isEmpty) {
      results.push(rowObj);
    }
  }

  return results;
};
