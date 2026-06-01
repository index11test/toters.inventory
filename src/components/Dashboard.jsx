import { useState } from 'react'
import { Package, AlertTriangle, XCircle, Layers, ChevronDown, ChevronUp } from 'lucide-react'
import { CATEGORIES, CATEGORY_STYLES, LOW_STOCK_THRESHOLD } from '../constants'

function StatCard({ icon: Icon, label, value, accent, sub, onClick, active }) {
  const Wrapper = onClick ? 'button' : 'div'
  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`text-left bg-slate-900/60 border ${active ? 'border-indigo-500' : 'border-slate-800'} rounded-xl p-5 hover:border-slate-700 transition-colors w-full block`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400 font-medium">{label}</p>
          <p className="text-3xl font-bold text-slate-100 mt-2 tabular-nums">{value}</p>
          {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
        </div>
        <div className={`p-2.5 rounded-lg ${accent}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </Wrapper>
  )
}

export default function Dashboard({ items }) {
  const [expanded, setExpanded] = useState(false)

  const totalQty = items.reduce((sum, i) => sum + Number(i.currentQuantity || 0), 0)
  const lowStock = items.filter(i => i.currentQuantity > 0 && i.currentQuantity < LOW_STOCK_THRESHOLD).length
  const outOfStock = items.filter(i => i.currentQuantity <= 0).length

  const byCategory = CATEGORIES.map(cat => {
    const list = items.filter(i => i.category === cat)
    return {
      name: cat,
      skus: list.length,
      total: list.reduce((s, i) => s + Number(i.currentQuantity || 0), 0),
    }
  })

  return (
    <div className="space-y-4 mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Package}
          label="Total Items in Stock"
          value={totalQty}
          sub={`${items.length} unique SKUs`}
          accent="bg-indigo-500/20 text-indigo-400"
        />
        <StatCard
          icon={AlertTriangle}
          label="Low Stock Alerts"
          value={lowStock}
          sub={`Quantity below ${LOW_STOCK_THRESHOLD}`}
          accent="bg-amber-500/20 text-amber-400"
        />
        <StatCard
          icon={XCircle}
          label="Out of Stock"
          value={outOfStock}
          sub="Need restock"
          accent="bg-rose-500/20 text-rose-400"
        />
        <StatCard
          icon={Layers}
          label="Categories"
          value={CATEGORIES.length}
          sub={expanded ? 'Click to collapse' : 'Click to expand breakdown'}
          accent="bg-emerald-500/20 text-emerald-400"
          onClick={() => setExpanded(v => !v)}
          active={expanded}
        />
      </div>

      {expanded && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-slate-200">Stock Breakdown by Category</p>
            <button
              onClick={() => setExpanded(false)}
              className="text-slate-500 hover:text-slate-300 transition-colors"
              aria-label="Collapse"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {byCategory.map(c => (
              <div key={c.name} className={`rounded-lg border p-3 ${CATEGORY_STYLES[c.name]}`}>
                <p className="text-xs font-medium opacity-80">{c.name}</p>
                <p className="text-2xl font-bold mt-1 tabular-nums">{c.total}</p>
                <p className="text-xs opacity-70 mt-0.5">{c.skus} SKU{c.skus === 1 ? '' : 's'}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
