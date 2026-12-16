import { Activity, RefreshCw } from "lucide-react";

export function DashboardHeader({
  loading,
  onRefresh,
  onSync,
}: {
  loading: boolean;
  onRefresh: () => void;
  onSync: () => void;
}) {
  return (
    <header className="flex h-20 items-center justify-between border-b border-gray-200 bg-white px-5 md:px-8">
      <div>
        <h2 className="text-xl font-semibold">Dashboard</h2>
        <p className="text-sm text-gray-500">Моніторинг та аналіз державних закупівель</p>
      </div>
      <div className="flex gap-2">
        <button onClick={onRefresh} disabled={loading} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">
          <RefreshCw size={16} />Оновити
        </button>
        <button onClick={onSync} disabled={loading} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          <Activity size={16} />Синхронізувати Prozorro
        </button>
      </div>
    </header>
  );
}
