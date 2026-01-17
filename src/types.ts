
export interface LogEntry {
  id: string;
  timestamp: Date;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface ProcessingStats {
  totalRows: number;
  processedRows: number;
  duplicatesFound: number;
  originalsFound: number;
  startTime: number | null;
  endTime: number | null;
}

export interface ExcelColumn {
  index: number;
  header: string;
  letter: string; // A, B, C...
}

export enum DetectionStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  READY = 'READY',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
}

export interface AppState {
  file: File | null;
  fileName: string;
  sheetName: string | null;
  status: DetectionStatus;
  
  // Data
  headers: string[];
  rawData: any[][]; // Array of arrays
  
  // Config
  threshold: number; // 0-100
  excludedTexts: string[]; // Strings to strip from content before comparison
  
  // Mapping
  contentColIndex: number;
  timeColIndex: number;
  resultColIndex: number;
  resultColName: string;
  
  // Runtime
  logs: LogEntry[];
  stats: ProcessingStats;
}
