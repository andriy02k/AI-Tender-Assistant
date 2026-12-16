export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export interface Stats {
  total: number;
  participate: number;
  review: number;
  skip: number;
  averageRelevanceScore: number;
}

export interface Tender {
  id: string;
  title: string;
  description?: string | null;
  buyerName?: string | null;
  amount?: string | number | null;
  currency?: string | null;
  status?: string | null;
  tenderUrl?: string | null;
  publishedAt?: string | null;
  deadlineAt?: string | null;
  relevanceScore?: number | null;
  recommendation?: "participate" | "review" | "skip" | null;
  aiExplanation?: string | null;
  risks?: string[] | null;
  requirements?: string[] | null;
}

export const recommendationLabels = {
  participate: "Рекомендуємо",
  review: "Потребує уваги",
  skip: "Не підходить",
};

export function formatAmount(amount?: string | number | null, currency = "UAH") {
  if (amount == null) return "Не вказано";
  return `${Number(amount).toLocaleString("uk-UA")} ${currency}`;
}

export function formatDate(date?: string | null) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("uk-UA");
}
