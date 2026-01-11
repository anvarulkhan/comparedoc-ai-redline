export interface DiffResult {
  html: string;
  additions: number;
  deletions: number;
}

export enum ViewMode {
  Split = 'SPLIT',
  Unified = 'UNIFIED'
}

export interface SummaryState {
  isLoading: boolean;
  content: string | null;
  error: string | null;
}
