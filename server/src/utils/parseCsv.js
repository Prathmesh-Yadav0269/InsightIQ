import fs from 'fs';
import csv from 'csv-parser';

export const parseCsvFile = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    
    fs.createReadStream(filePath)
      .pipe(csv({
        mapHeaders: ({ header }) => header.trim()
      }))
      .on('data', (data) => {
        // Clean cell values (trim spaces)
        const cleanedRow = {};
        let isEmpty = true;
        
        Object.keys(data).forEach(key => {
          const rawVal = data[key];
          const val = rawVal !== null && rawVal !== undefined ? String(rawVal).trim() : '';
          cleanedRow[key] = val;
          if (val !== '') {
            isEmpty = false;
          }
        });
        
        // Only append row if it's not completely blank
        if (!isEmpty) {
          results.push(cleanedRow);
        }
      })
      .on('end', () => {
        resolve(results);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};
