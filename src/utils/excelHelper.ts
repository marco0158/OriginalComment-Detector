
import * as XLSX from 'xlsx';

export const getColumnLetter = (colIndex: number): string => {
  let temp, letter = '';
  let col = colIndex;
  while (col >= 0) {
    temp = col % 26;
    letter = String.fromCharCode(temp + 65) + letter;
    col = Math.floor(col / 26) - 1;
  }
  return letter;
};

export const parseExcelFile = async (file: File): Promise<{ headers: string[], data: any[][], sheetName: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        
        // Use header:1 to get array of arrays
        const jsonData = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1, defval: '' });
        
        if (jsonData.length === 0) {
          reject(new Error("File is empty"));
          return;
        }

        const headers = jsonData[0].map(String);
        // Remove header row from data for processing, but we might want to keep it conceptually
        // For this app, we return full data including headers to keep indices aligned 1:1 with Excel
        resolve({ headers, data: jsonData, sheetName });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
};

export const saveExcelFile = (data: any[][], fileName: string) => {
  const ws = XLSX.utils.aoa_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Result");
  XLSX.writeFile(wb, fileName);
};

// Simple Jaccard Similarity for performance on large datasets (Token overlap)
// Much faster than Levenshtein for long text
export const calculateSimilarity = (str1: string, str2: string): number => {
  if (!str1 || !str2) return 0;
  if (str1 === str2) return 100;

  const s1 = str1.toLowerCase().trim();
  const s2 = str2.toLowerCase().trim();
  
  // Edge case for very short strings where bigrams fail
  if (s1.length < 2 || s2.length < 2) {
    return s1 === s2 ? 100 : 0;
  }

  // Create bigrams
  const bigrams1 = new Set<string>();
  for (let i = 0; i < s1.length - 1; i++) {
    bigrams1.add(s1.substring(i, i + 2));
  }

  const bigrams2 = new Set<string>();
  for (let i = 0; i < s2.length - 1; i++) {
    bigrams2.add(s2.substring(i, i + 2));
  }

  const intersection = new Set([...bigrams1].filter(x => bigrams2.has(x)));
  const union = new Set([...bigrams1, ...bigrams2]);

  if (union.size === 0) return 0;
  
  return (intersection.size / union.size) * 100;
};
