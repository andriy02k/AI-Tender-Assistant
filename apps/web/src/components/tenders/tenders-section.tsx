import { FileText, Search } from "lucide-react";
import { formatAmount, formatDate, type Tender } from "@/lib/tenders";
import { RecommendationBadge } from "./recommendation-badge";

const filters = [
  { value: "all", label: "Усі" },
  { value: "participate", label: "Рекомендуємо" },
  { value: "review", label: "На розгляд" },
  { value: "skip", label: "Не підходять" },
];

export function TendersSection({
  tenders, filteredTenders, loading, error, filter, search,
  onFilterChange, onSearchChange, onSelect,
}: {
  tenders: Tender[];
  filteredTenders: Tender[];
  loading: boolean;
  error: string;
  filter: string;
  search: string;
  onFilterChange: (filter: string) => void;
  onSearchChange: (search: string) => void;
  onSelect: (tender: Tender) => void;
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div><h3 className="font-semibold">Знайдені тендери</h3><p className="mt-1 text-sm text-gray-500">Тендери, що відповідають профілю компанії</p></div>
        <div className="relative"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Пошук тендерів..." className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 sm:w-64" /></div>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">{filters.map((item) => <button key={item.value} onClick={() => onFilterChange(item.value)} className={`rounded-lg px-3 py-2 text-sm transition ${filter === item.value ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>{item.label}</button>)}</div>
      {error && <div className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {loading ? <div className="py-16 text-center text-sm text-gray-500">Завантаження тендерів...</div> : filteredTenders.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-center"><div className="mb-4 rounded-2xl bg-gray-100 p-4 text-gray-400"><FileText size={30} /></div><h4 className="font-medium">{tenders.length === 0 ? "Поки немає релевантних тендерів" : "Тендерів не знайдено"}</h4><p className="mt-2 max-w-md text-sm text-gray-500">{tenders.length === 0 ? "Коли AI знайде закупівлі, що відповідають профілю компанії, вони з'являться тут." : "Спробуйте змінити фільтр або пошуковий запит."}</p></div>
      ) : <div className="overflow-x-auto"><table className="w-full min-w-[750px] text-left text-sm"><thead><tr className="border-b border-gray-100 text-xs text-gray-500"><th className="pb-3 font-medium">Тендер</th><th className="pb-3 font-medium">Замовник</th><th className="pb-3 font-medium">Сума</th><th className="pb-3 font-medium">Оцінка AI</th><th className="pb-3 font-medium">Рекомендація</th></tr></thead><tbody>{filteredTenders.map((tender) => <tr key={tender.id} onClick={() => onSelect(tender)} className="cursor-pointer border-b border-gray-50 transition hover:bg-gray-50"><td className="max-w-xs py-4 pr-4"><p className="line-clamp-2 font-medium">{tender.title}</p><p className="mt-1 text-xs text-gray-400">{formatDate(tender.publishedAt)}</p></td><td className="max-w-[180px] truncate py-4 pr-4 text-gray-600">{tender.buyerName || "—"}</td><td className="py-4 pr-4 whitespace-nowrap">{formatAmount(tender.amount, tender.currency || "UAH")}</td><td className="py-4 pr-4"><span className="font-semibold">{tender.relevanceScore ?? 0}/100</span></td><td className="py-4"><RecommendationBadge recommendation={tender.recommendation} /></td></tr>)}</tbody></table></div>}
    </section>
  );
}
