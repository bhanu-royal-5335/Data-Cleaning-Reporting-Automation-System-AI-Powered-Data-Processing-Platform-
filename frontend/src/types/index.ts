export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export interface AISuggestion {
  col: string;
  type: string;
  recommendation: string;
  action: string;
  severity: 'low' | 'medium' | 'high';
}

export interface ColumnStat {
  column: string;
  data_type: string;
  null_count: number;
  unique_count: number;
  sample_values: string[];
  mean?: number;
  std?: number;
  min?: number;
  max?: number;
}

export interface AnalyticsData {
  missing_chart?: Array<{ column: string; missing_count: number; missing_pct: number }>;
  pie_charts?: Record<string, Array<{ name: string; value: number }>>;
  histograms?: Record<string, Array<{ bin: string; count: number }>>;
  box_plots?: Record<string, {
    min: number;
    q1: number;
    median: number;
    q3: number;
    max: number;
    outlier_count: number;
    outliers: number[];
  }>;
  correlation_matrix?: {
    columns: string[];
    values: number[][];
  };
  scatter_data?: Array<{ x: number; y: number; id: number }>;
  column_stats?: ColumnStat[];
}

export interface Dataset {
  _id: string;
  name: string;
  originalName: string;
  fileType: string;
  rawFilePath: string;
  cleanedCsvPath?: string;
  cleanedExcelPath?: string;
  pdfReportPath?: string;
  htmlReportPath?: string;
  status: 'uploaded' | 'analyzed' | 'cleaning' | 'cleaned' | 'failed';
  rows: number;
  columns: number;
  missingValues: number;
  duplicates: number;
  outliers: number;
  qualityScore: number;
  cleaningAccuracy: number;
  columnTypes?: Record<string, string>;
  analytics?: AnalyticsData;
  aiSuggestions?: AISuggestion[];
  auditLog?: string[];
  cleaningOptions?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogItem {
  _id: string;
  user?: string;
  action: string;
  datasetId?: string;
  datasetName?: string;
  details: string;
  timestamp: string;
}

export interface CleaningOptions {
  duplicate_action: 'remove' | 'keep';
  missing_strategy: 'auto' | 'mean' | 'median' | 'mode' | 'drop';
  custom_strategies?: Record<string, string>;
  outlier_method: 'iqr' | 'zscore';
  outlier_threshold: number;
  outlier_action: 'cap' | 'remove' | 'ignore';
  feature_engineering: boolean;
}
