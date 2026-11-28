import type {
  Filters,
  MonthlyRecord,
  OverviewData,
  PaginatedResponse,
  SentimentData,
  WordRecord,
} from "./types";
export const API_BASE_URL =
  (import.meta.env["VITE_API_BASE_URL"] as string | undefined) ?? "http://localhost:8000";
export const IS_DEMO = import.meta.env["VITE_DATA_SOURCE"] !== "api";
async function request<T>(path: string, filters: Filters = {}): Promise<T> {
  const url = new URL(path, API_BASE_URL);
  for (const [key, value] of Object.entries(filters))
    if (value !== undefined && key !== "product") url.searchParams.set(key, String(value));
  url.searchParams.set("pageSize", "10");
  let response: Response;
  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(15000),
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new Error(
      "Unable to reach the FastAPI service. Check the API address and allow this site in the backend CORS settings.",
    );
  }
  if (!response.ok)
    throw new Error(
      `The API returned ${response.status}. Please try again or check the backend service.`,
    );
  return response.json() as Promise<T>;
}
export const api = {
  overview: () => request<OverviewData>("/api/overview"),
  monthly: (filters: Filters) => request<MonthlyRecord[]>("/api/monthly-trends", filters),
  sentiment: (filters: Filters) => request<SentimentData>("/api/sentiment", filters),
  words: (filters: Filters, metric: "frequency" | "tfidf") =>
    request<PaginatedResponse<WordRecord>>(
      `/api/products/${encodeURIComponent(filters.product ?? "")}/${metric === "frequency" ? "word-frequency" : "tfidf"}`,
      filters,
    ),
};
