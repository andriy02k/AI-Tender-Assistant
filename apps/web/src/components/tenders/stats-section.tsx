import { AlertCircle, Bot, CheckCircle2, FileText, XCircle } from "lucide-react";
import type { Stats } from "@/lib/tenders";

export function StatsSection({ stats, loading }: { stats: Stats | null; loading: boolean }) {
  const cards = [
    { title: "Усього тендерів", value: stats?.total ?? 0, icon: FileText, color: "text-blue-600 bg-blue-50" },
    { title: "Рекомендуємо", value: stats?.participate ?? 0, icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50" },
    { title: "Потребують уваги", value: stats?.review ?? 0, icon: AlertCircle, color: "text-amber-600 bg-amber-50" },
    { title: "Не підходять", value: stats?.skip ?? 0, icon: XCircle, color: "text-red-600 bg-red-50" },
  ];

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Загальна статистика</h3>
          <p className="text-sm text-gray-500">Результати AI-аналізу тендерів</p>
        </div>
        <div className="hidden items-center gap-2 text-sm text-gray-500 sm:flex"><Bot size={17} />AI analysis</div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ title, value, icon: Icon, color }) => (
          <div key={title} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between"><p className="text-sm text-gray-500">{title}</p><div className={`rounded-xl p-2.5 ${color}`}><Icon size={20} /></div></div>
            <p className="mt-4 text-3xl font-semibold">{loading ? "—" : value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
