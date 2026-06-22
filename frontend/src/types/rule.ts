export interface Rule {
  antecedent: string[];
  consequent: string[];
  support: number;
  confidence: number;
  lift: number;
}

export interface AnalyzeResponse {
  algorithm: string;
  min_support: number;
  min_confidence: number;
  sort_by: string;
  n_frequent_itemsets: number;
  total_rules: number;
  execution_time_ms: number;
  avg_lift: number;
  max_lift: number;
  rules: Rule[];
}

export interface ComparisonRow {
  min_support: number;
  min_confidence: number;
  n_frequent_itemsets: number;
  total_rules: number;
  avg_lift: number;
  max_lift: number;
  execution_time_ms: number;
}

export interface ComparisonResponse {
  algorithm: string;
  total_transactions: number;
  results: ComparisonRow[];
}

export interface DashboardSummary {
  file_name: string;
  file_size: string;
  uploaded_at: string;
  total_columns: number;
  status: string;
}

export interface DashboardStats {
  source: string;
  total_transaksi: number;
  total_produk: number;
  total_record: number;
  total_kategori?: number;
  produk_terlaris: string;
  top_products: { product: string; count: number; pct: number }[];
  basket_distribution: { label: string; count: number; pct: number }[];
  summary: DashboardSummary;
}

export interface FrequentItemset {
  items: string[];
  length: number;
  support: number;
}

export interface FrequentItemsetsResponse {
  min_support: number;
  total: number;
  itemsets: FrequentItemset[];
}

export interface PreprocessingStep {
  name: string;
  description: string;
  value: number;
}

export interface PreprocessingReport {
  source: string;
  steps: PreprocessingStep[];
  records_after_cleaning: number;
  total_transactions: number;
  unique_products: number;
  basket_size: { min: number; max: number; mean: number; median: number };
  sample_transactions: string[][];
}

export interface DatasetPreview {
  source: string;
  columns: string[];
  rows: Record<string, string | number>[];
  total_rows: number;
}

export interface TopProduct {
  product: string;
  count: number;
}

export interface Recommendation {
  type: "stok" | "promo" | "kategori" | "bundling";
  title: string;
  text: string;
  metric?: string | null;
  strength?: "kuat" | "sedang" | "lemah";
}

export interface RecommendationsResponse {
  source: string;
  total_recommendations: number;
  recommendations: Recommendation[];
  note: string | null;
}
