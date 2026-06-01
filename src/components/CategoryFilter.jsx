import { CATEGORIES } from '../constants'

export default function CategoryFilter({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="px-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors min-w-[180px]"
    >
      <option value="">All Categories</option>
      {CATEGORIES.map(c => (
        <option key={c} value={c}>{c}</option>
      ))}
    </select>
  )
}
