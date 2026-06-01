import { Minus, Plus, Pencil, Trash2 } from 'lucide-react'
import { CATEGORY_STYLES, LOW_STOCK_THRESHOLD } from '../constants'

function QtyText({ qty }) {
  let cls = 'text-emerald-400'
  if (qty <= 0) cls = 'text-rose-400'
  else if (qty < LOW_STOCK_THRESHOLD) cls = 'text-amber-400'
  return <span className={`font-bold text-lg tabular-nums ${cls}`}>{qty}</span>
}

export default function InventoryTable({ items, onIncrement, onDecrement, onEdit, onDelete }) {
  if (items.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-12 text-center">
        <p className="text-slate-400">No items match your filters.</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-900/80 border-b border-slate-800">
              <th className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400 px-5 py-3">Item</th>
              <th className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400 px-5 py-3">Model</th>
              <th className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400 px-5 py-3">Category</th>
              <th className="text-center text-xs font-semibold uppercase tracking-wider text-slate-400 px-5 py-3">Quantity</th>
              <th className="text-right text-xs font-semibold uppercase tracking-wider text-slate-400 px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id} className="border-b border-slate-800/50 last:border-0 hover:bg-slate-800/30 transition-colors">
                <td className="px-5 py-4 font-medium text-slate-100">{item.itemName}</td>
                <td className="px-5 py-4 text-slate-300 font-mono text-sm">{item.model || '—'}</td>
                <td className="px-5 py-4">
                  <span className={`inline-block px-2.5 py-1 rounded-md border text-xs font-medium ${CATEGORY_STYLES[item.category] || 'bg-slate-500/15 text-slate-300 border-slate-500/30'}`}>
                    {item.category}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => onDecrement(item.id)}
                      disabled={item.currentQuantity <= 0}
                      className="p-1.5 bg-slate-800 hover:bg-rose-600 disabled:opacity-30 disabled:cursor-not-allowed rounded-md text-slate-300 transition-colors"
                      aria-label="Decrement quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <div className="w-12 text-center">
                      <QtyText qty={item.currentQuantity} />
                    </div>
                    <button
                      onClick={() => onIncrement(item.id)}
                      className="p-1.5 bg-slate-800 hover:bg-emerald-600 rounded-md text-slate-300 transition-colors"
                      aria-label="Increment quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onEdit(item)}
                      className="p-2 hover:bg-slate-800 rounded-md text-slate-400 hover:text-indigo-400 transition-colors"
                      aria-label="Edit item"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(item)}
                      className="p-2 hover:bg-slate-800 rounded-md text-slate-400 hover:text-rose-400 transition-colors"
                      aria-label="Delete item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
