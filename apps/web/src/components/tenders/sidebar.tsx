import { Activity } from "lucide-react";

export function Sidebar() {
  return (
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
        <p className="mt-2 text-xs text-gray-500">AI-powered tender monitoring</p>
      </div>
    </aside>
  );
}
