export interface PasswordOptions {
  length: number;
  useUpper: boolean;
  useLower: boolean;
  useDigits: boolean;
  useSymbols: boolean;
  excludeAmbiguous: boolean;
  autoCopy: boolean;
}

export interface PasswordResult {
  password: string;
  poolSize: number;
  entropy: number;
  rating: 'Weak' | 'Moderate' | 'Strong' | 'Very Strong' | 'Invalid';
  color: string;
  pct: number;
  error?: string;
}

export interface HistoryItem {
  id: string;
  password: string;
  rating: string;
  color: string;
  time: string;
}

export interface TestResult {
  success: boolean;
  exitCode: number;
  output: string;
}
