import { ExternalLink, X } from "lucide-react";
import { formatAmount, formatDate, type Tender } from "@/lib/tenders";
import { RecommendationBadge } from "./recommendation-badge";

export function TenderDetails({ tender, onClose }: { tender: Tender; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl" onClick={(event) => event.stopPropagation()}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <div><p className="mb-2 text-xs font-medium uppercase tracking-wide text-blue-600">Деталі тендера</p><h3 className="text-xl font-semibold">{tender.title}</h3></div>
          <button onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"><X size={20} /></button>
        </div>
        <div className="mb-6 grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
          <div><p className="text-xs text-gray-500">Замовник</p><p className="mt-1 text-sm font-medium">{tender.buyerName || "Не вказано"}</p></div>
          <div><p className="text-xs text-gray-500">Очікувана сума</p><p className="mt-1 text-sm font-medium">{formatAmount(tender.amount, tender.currency || "UAH")}</p></div>
          <div><p className="text-xs text-gray-500">Дата публікації</p><p className="mt-1 text-sm font-medium">{formatDate(tender.publishedAt)}</p></div>
          <div><p className="text-xs text-gray-500">Кінцевий термін</p><p className="mt-1 text-sm font-medium">{formatDate(tender.deadlineAt)}</p></div>
        </div>
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between"><h4 className="font-semibold">AI-аналіз</h4><span className="text-lg font-bold text-blue-600">{tender.relevanceScore ?? 0}/100</span></div>
          <RecommendationBadge recommendation={tender.recommendation} />
          <p className="mt-3 whitespace-pre-line text-sm leading-6 text-gray-600">{tender.aiExplanation || "Пояснення відсутнє."}</p>
        </div>
        {[
          { title: "Ризики", items: tender.risks },
          { title: "Вимоги", items: tender.requirements },
        ].map((section) => <div key={section.title} className="mb-5"><h4 className="mb-2 font-semibold">{section.title}</h4>{section.items?.length ? <ul className="list-inside list-disc space-y-1 text-sm text-gray-600">{section.items.map((item, index) => <li key={index}>{item}</li>)}</ul> : <p className="text-sm text-gray-400">Немає даних</p>}</div>)}
        {tender.tenderUrl && <a href={tender.tenderUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700">Відкрити на Prozorro<ExternalLink size={16} /></a>}
      </div>
    </div>
  );
}
