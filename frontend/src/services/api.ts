import type {
  AnalyzeResponse,
  ComparisonResponse,
  DashboardStats,
  DatasetPreview,
  FrequentItemsetsResponse,
  PreprocessingReport,
  RecommendationsResponse,
  Rule,
  TopProduct,
} from "@/types/rule";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

async function getJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Request gagal (${res.status}): ${detail}`);
  }
  return res.json();
}

export function getDashboardData() {
  return getJSON<DashboardStats>("/dashboard");
}

export function getTopRules() {
  return getJSON<Rule[]>("/top-rules");
}

export function getDatasetInfo() {
  return getJSON<{
    source: string;
    columns: string[];
    total_columns: number;
    total_rows: number;
    status: string;
  }>("/dataset/info");
}

export function getDatasetPreview(limit = 20) {
  return getJSON<DatasetPreview>(`/dataset/preview?limit=${limit}`);
}

export function getPreprocessing() {
  return getJSON<PreprocessingReport>("/preprocessing");
}

export function getTopProducts(limit = 10) {
  return getJSON<{ products: TopProduct[] }>(`/top-products?limit=${limit}`);
}

export function getFrequentItemsets(minSupport: number, limit = 50) {
  return getJSON<FrequentItemsetsResponse>(
    `/frequent-itemsets?min_support=${minSupport}&limit=${limit}`
  );
}

export function analyzeRules(
  minSupport: number,
  minConfidence: number,
  sortBy: "lift" | "confidence" | "support" = "lift",
  limit = 50
) {
  return getJSON<AnalyzeResponse>(
    `/analyze?min_support=${minSupport}&min_confidence=${minConfidence}&sort_by=${sortBy}&limit=${limit}`
  );
}

export function getRecommendations(
  minSupport = 0.003,
  minConfidence = 0.05,
  maxBundles = 5
) {
  return getJSON<RecommendationsResponse>(
    `/recommendations?min_support=${minSupport}&min_confidence=${minConfidence}&max_bundles=${maxBundles}`
  );
}

export function compareParameters(
  supports: number[],
  confidences: number[],
  algorithm: "fpgrowth" | "apriori" = "fpgrowth"
) {
  const s = supports.join(",");
  const c = confidences.join(",");
  return getJSON<ComparisonResponse>(
    `/compare?supports=${s}&confidences=${c}&algorithm=${algorithm}`
  );
}

export async function uploadDataset(file: File): Promise<DashboardStats & { message: string }> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_URL}/upload`, { method: "POST", body: form });
  if (!res.ok) {
    const data = await res.json().catch(() => ({ detail: "Upload gagal" }));
    throw new Error(data.detail ?? "Upload gagal");
  }
  return res.json();
}
