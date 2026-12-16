
"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  RefreshCw,
  Search,
  FileText,
  CheckCircle2,
  AlertCircle,
  XCircle,
  X,
  ExternalLink,
  Bot,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

interface Stats {
  total: number;
  participate: number;
  review: number;
  skip: number;
  averageRelevanceScore: number;
}

interface Tender {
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

const recommendationLabels = {
  participate: "Рекомендуємо",
  review: "Потребує уваги",
  skip: "Не підходить",
};

function formatAmount(amount?: string | number | null, currency = "UAH") {
  if (amount == null) return "Не вказано";

  return `${Number(amount).toLocaleString("uk-UA")} ${currency}`;
}

function formatDate(date?: string | null) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("uk-UA");
}

function RecommendationBadge({
  recommendation,
}: {
  recommendation: Tender["recommendation"];
}) {
  const styles = {
    participate: "bg-emerald-50 text-emerald-700",
    review: "bg-amber-50 text-amber-700",
    skip: "bg-red-50 text-red-700",
  };

  const label = recommendation
    ? recommendationLabels[recommendation]
    : "Не визначено";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${recommendation ? styles[recommendation] : "bg-gray-100 text-gray-600"
        }`}
    >
      {label}
    </span>
  );
}

export default function Home() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [selectedTender, setSelectedTender] = useState<Tender | null>(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [statsResponse, tendersResponse] = await Promise.all([
        fetch(`${API_URL}/tenders/stats`),
        fetch(`${API_URL}/tenders`),
      ]);

      if (!statsResponse.ok || !tendersResponse.ok) {
        throw new Error("Не вдалося отримати дані з API");
      }

      const statsData = await statsResponse.json();
      const tendersData = await tendersResponse.json();

      setStats(statsData);
      setTenders(tendersData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Невідома помилка",
      );
    } finally {
      setLoading(false);
    }
  }

  async function syncTenders() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/tenders/sync`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Не вдалося синхронізувати тендери");
      }

      const result = await response.json();

      await loadData();

      alert(
        `Синхронізацію завершено!\nОтримано: ${result.received}\nНових релевантних: ${result.synced}\nПропущено: ${result.skipped}`,
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Помилка синхронізації",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredTenders = tenders.filter((tender) => {
    const matchesFilter =
      filter === "all" || tender.recommendation === filter;

    const query = search.toLowerCase();

    const matchesSearch =
      tender.title.toLowerCase().includes(query) ||
      (tender.buyerName || "").toLowerCase().includes(query);

    return matchesFilter && matchesSearch;
  });

  const statCards = [
    {
      title: "Усього тендерів",
      value: stats?.total ?? 0,
      icon: FileText,
      color: "text-blue-600 bg-blue-50",
    },
    {
      title: "Рекомендуємо",
      value: stats?.participate ?? 0,
      icon: CheckCircle2,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      title: "Потребують уваги",
      value: stats?.review ?? 0,
      icon: AlertCircle,
      color: "text-amber-600 bg-amber-50",
    },
    {
      title: "Не підходять",
      value: stats?.skip ?? 0,
      icon: XCircle,
      color: "text-red-600 bg-red-50",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-gray-900">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-[#151b2b] text-white md:flex">
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
            <Activity size={22} />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Tender AI</h1>
            <p className="text-xs text-gray-400">Assistant</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium">
            <Activity size={18} />
            Dashboard
          </div>
        </nav>

        <div className="border-t border-white/10 p-5">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Prozorro integration
          </div>
          <p className="mt-2 text-xs text-gray-500">
            AI-powered tender monitoring
          </p>
        </div>
      </aside>

      <main className="min-h-screen md:ml-64">
        <header className="flex h-20 items-center justify-between border-b border-gray-200 bg-white px-5 md:px-8">
          <div>
            <h2 className="text-xl font-semibold">Dashboard</h2>
            <p className="text-sm text-gray-500">
              Моніторинг та аналіз державних закупівель
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadData}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Оновити
            </button>

            <button
              onClick={syncTenders}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Activity size={16} />
              Синхронізувати Prozorro
            </button>
          </div>
        </header>

        <div className="space-y-7 p-5 md:p-8">
          <section>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Загальна статистика</h3>
                <p className="text-sm text-gray-500">
                  Результати AI-аналізу тендерів
                </p>
              </div>
              <div className="hidden items-center gap-2 text-sm text-gray-500 sm:flex">
                <Bot size={17} />
                AI analysis
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-500">{card.title}</p>
                      <div className={`rounded-xl p-2.5 ${card.color}`}>
                        <Icon size={20} />
                      </div>
                    </div>
                    <p className="mt-4 text-3xl font-semibold">
                      {loading ? "—" : card.value}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-semibold">Знайдені тендери</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Тендери, що відповідають профілю компанії
                </p>
              </div>

              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Пошук тендерів..."
                  className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 sm:w-64"
                />
              </div>
            </div>

            <div className="mb-5 flex flex-wrap gap-2">
              {[
                { value: "all", label: "Усі" },
                { value: "participate", label: "Рекомендуємо" },
                { value: "review", label: "На розгляд" },
                { value: "skip", label: "Не підходять" },
              ].map((item) => (
                <button
                  key={item.value}
                  onClick={() => setFilter(item.value)}
                  className={`rounded-lg px-3 py-2 text-sm transition ${filter === item.value
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {error && (
              <div className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="py-16 text-center text-sm text-gray-500">
                Завантаження тендерів...
              </div>
            ) : filteredTenders.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-center">
                <div className="mb-4 rounded-2xl bg-gray-100 p-4 text-gray-400">
                  <FileText size={30} />
                </div>
                <h4 className="font-medium">
                  {tenders.length === 0
                    ? "Поки немає релевантних тендерів"
                    : "Тендерів не знайдено"}
                </h4>
                <p className="mt-2 max-w-md text-sm text-gray-500">
                  {tenders.length === 0
                    ? "Коли AI знайде закупівлі, що відповідають профілю компанії, вони з'являться тут."
                    : "Спробуйте змінити фільтр або пошуковий запит."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs text-gray-500">
                      <th className="pb-3 font-medium">Тендер</th>
                      <th className="pb-3 font-medium">Замовник</th>
                      <th className="pb-3 font-medium">Сума</th>
                      <th className="pb-3 font-medium">Оцінка AI</th>
                      <th className="pb-3 font-medium">Рекомендація</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTenders.map((tender) => (
                      <tr
                        key={tender.id}
                        onClick={() => setSelectedTender(tender)}
                        className="cursor-pointer border-b border-gray-50 transition hover:bg-gray-50"
                      >
                        <td className="max-w-xs py-4 pr-4">
                          <p className="line-clamp-2 font-medium">
                            {tender.title}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {formatDate(tender.publishedAt)}
                          </p>
                        </td>
                        <td className="max-w-[180px] truncate py-4 pr-4 text-gray-600">
                          {tender.buyerName || "—"}
                        </td>
                        <td className="py-4 pr-4 whitespace-nowrap">
                          {formatAmount(tender.amount, tender.currency || "UAH")}
                        </td>
                        <td className="py-4 pr-4">
                          <span className="font-semibold">
                            {tender.relevanceScore ?? 0}/100
                          </span>
                        </td>
                        <td className="py-4">
                          <RecommendationBadge
                            recommendation={tender.recommendation}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {stats && (
            <div className="text-sm text-gray-500">
              Середня релевантність:{" "}
              <span className="font-semibold text-gray-800">
                {stats.averageRelevanceScore}/100
              </span>
            </div>
          )}
        </div>
      </main>

      {selectedTender && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedTender(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-blue-600">
                  Tender details
                </p>
                <h3 className="text-xl font-semibold">
                  {selectedTender.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedTender(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-6 grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">Замовник</p>
                <p className="mt-1 text-sm font-medium">
                  {selectedTender.buyerName || "Не вказано"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Очікувана сума</p>
                <p className="mt-1 text-sm font-medium">
                  {formatAmount(
                    selectedTender.amount,
                    selectedTender.currency || "UAH",
                  )}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Дата публікації</p>
                <p className="mt-1 text-sm font-medium">
                  {formatDate(selectedTender.publishedAt)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Кінцевий термін</p>
                <p className="mt-1 text-sm font-medium">
                  {formatDate(selectedTender.deadlineAt)}
                </p>
              </div>
            </div>

            <div className="mb-6">
              <div className="mb-2 flex items-center justify-between">
                <h4 className="font-semibold">AI-аналіз</h4>
                <span className="text-lg font-bold text-blue-600">
                  {selectedTender.relevanceScore ?? 0}/100
                </span>
              </div>
              <RecommendationBadge
                recommendation={selectedTender.recommendation}
              />
              <p className="mt-3 whitespace-pre-line text-sm leading-6 text-gray-600">
                {selectedTender.aiExplanation || "Пояснення відсутнє."}
              </p>
            </div>

            {[
              { title: "Ризики", items: selectedTender.risks },
              { title: "Вимоги", items: selectedTender.requirements },
            ].map((section) => (
              <div key={section.title} className="mb-5">
                <h4 className="mb-2 font-semibold">{section.title}</h4>
                {section.items?.length ? (
                  <ul className="list-inside list-disc space-y-1 text-sm text-gray-600">
                    {section.items.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-400">Немає даних</p>
                )}
              </div>
            ))}

            {selectedTender.tenderUrl && (
              <a
                href={selectedTender.tenderUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Відкрити на Prozorro
                <ExternalLink size={16} />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
