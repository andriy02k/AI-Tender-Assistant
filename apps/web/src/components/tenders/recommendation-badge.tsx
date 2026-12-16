import { recommendationLabels, type Tender } from "@/lib/tenders";

export function RecommendationBadge({
  recommendation,
}: {
  recommendation: Tender["recommendation"];
}) {
  const styles = {
    participate: "bg-emerald-50 text-emerald-700",
    review: "bg-amber-50 text-amber-700",
    skip: "bg-red-50 text-red-700",
  };
  const label = recommendation ? recommendationLabels[recommendation] : "Не визначено";

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${recommendation ? styles[recommendation] : "bg-gray-100 text-gray-600"}`}>
      {label}
    </span>
  );
}
