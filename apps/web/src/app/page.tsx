"use client";

import { useEffect, useState } from "react";
import { DashboardHeader } from "@/components/tenders/dashboard-header";
import { Sidebar } from "@/components/tenders/sidebar";
import { StatsSection } from "@/components/tenders/stats-section";
import { TenderDetails } from "@/components/tenders/tender-details";
import { TendersSection } from "@/components/tenders/tenders-section";
import { API_URL, type Stats, type Tender } from "@/lib/tenders";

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
      setError(err instanceof Error ? err.message : "Невідома помилка");
    } finally {
      setLoading(false);
    }
  }

  async function syncTenders() {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(`${API_URL}/tenders/sync`, { method: "POST" });
      if (!response.ok) {
        throw new Error("Не вдалося синхронізувати тендери");
      }
      const result = await response.json();
      await loadData();
      alert(`Синхронізацію завершено!\nОтримано: ${result.received}\nНових релевантних: ${result.synced}\nПропущено: ${result.skipped}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Помилка синхронізації");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredTenders = tenders.filter((tender) => {
    const matchesFilter = filter === "all" || tender.recommendation === filter;
    const query = search.toLowerCase();
    const matchesSearch = tender.title.toLowerCase().includes(query) ||
      (tender.buyerName || "").toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-gray-900">
      <Sidebar />
      <main className="min-h-screen md:ml-64">
        <DashboardHeader loading={loading} onRefresh={loadData} onSync={syncTenders} />
        <div className="space-y-7 p-5 md:p-8">
          <StatsSection stats={stats} loading={loading} />
          <TendersSection
            tenders={tenders}
            filteredTenders={filteredTenders}
            loading={loading}
            error={error}
            filter={filter}
            search={search}
            onFilterChange={setFilter}
            onSearchChange={setSearch}
            onSelect={setSelectedTender}
          />
          {stats && <div className="text-sm text-gray-500">Середня релевантність: <span className="font-semibold text-gray-800">{stats.averageRelevanceScore}/100</span></div>}
        </div>
      </main>
      {selectedTender && <TenderDetails tender={selectedTender} onClose={() => setSelectedTender(null)} />}
    </div>
  );
}
