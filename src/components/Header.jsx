import { Boxes, Plus, Database } from 'lucide-react'

export default function Header({ onAdd, dbPath }) {
  return (
    <header className="flex items-center justify-between mb-8 gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="p-2.5 bg-indigo-500/20 rounded-xl border border-indigo-500/30 shrink-0">
          <Boxes className="w-6 h-6 text-indigo-400" />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-slate-100">Inventory Manager</h1>
          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
            <Database className="w-3 h-3 shrink-0" />
            <span className="truncate" title={dbPath}>
              {dbPath || 'Initializing local database…'}
            </span>
          </p>
        </div>
      </div>
      <button
        onClick={onAdd}
        className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg transition-colors shadow-lg shadow-indigo-600/20 shrink-0"
      >
        <Plus className="w-5 h-5" />
        Add Item
      </button>
    </header>
  )
}
