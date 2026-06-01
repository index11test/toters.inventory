import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { CATEGORIES } from '../constants'

const empty = { itemName: '', model: '', currentQuantity: 0, category: CATEGORIES[0] }

export default function ItemModal({ open, initial, onClose, onSubmit }) {
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(initial ? { ...initial } : empty)
      setErrors({})
      setSubmitting(false)
    }
  }, [open, initial])

  if (!open) return null

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    const newErrors = {}
    if (!form.itemName.trim()) newErrors.itemName = 'Item name is required'
    const qty = Number(form.currentQuantity)
    if (!Number.isFinite(qty) || qty < 0) newErrors.currentQuantity = 'Must be 0 or more'
    if (!CATEGORIES.includes(form.category)) newErrors.category = 'Invalid category'
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        itemName: form.itemName.trim(),
        model: (form.model || '').trim(),
        currentQuantity: Math.max(0, parseInt(qty, 10)),
        category: form.category,
      })
    } catch (err) {
      setErrors({ form: err.message || String(err) })
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-md"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-slate-100">
            {initial ? 'Edit Item' : 'Add New Item'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-800 rounded-md text-slate-400 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Item Name</label>
            <input
              type="text"
              value={form.itemName}
              onChange={e => update('itemName', e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
              placeholder="e.g. AP Uni-Fi"
              autoFocus
            />
            {errors.itemName && <p className="mt-1 text-xs text-rose-400">{errors.itemName}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Model</label>
            <input
              type="text"
              value={form.model || ''}
              onChange={e => update('model', e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
              placeholder="e.g. Deco M5"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Quantity</label>
              <input
                type="number"
                min="0"
                value={form.currentQuantity}
                onChange={e => update('currentQuantity', e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
              />
              {errors.currentQuantity && <p className="mt-1 text-xs text-rose-400">{errors.currentQuantity}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Category</label>
              <select
                value={form.category}
                onChange={e => update('category', e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          {errors.form && (
            <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-lg">
              <p className="text-sm text-rose-300">{errors.form}</p>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
            >
              {submitting ? 'Saving…' : (initial ? 'Save Changes' : 'Add Item')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
