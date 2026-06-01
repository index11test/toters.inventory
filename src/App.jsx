import { useEffect, useMemo, useState } from 'react'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import SearchBar from './components/SearchBar'
import CategoryFilter from './components/CategoryFilter'
import InventoryTable from './components/InventoryTable'
import ItemModal from './components/ItemModal'
import ConfirmDialog from './components/ConfirmDialog'
import { useInventory } from './hooks/useInventory'
import { api, isElectron } from './api'

export default function App() {
  const { items, loading, error, adjust, create, update, remove } = useInventory()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [dbPath, setDbPath] = useState('')

  useEffect(() => {
    api.dbPath().then(setDbPath).catch(() => setDbPath(''))
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter(i => {
      const matchesQ =
        !q ||
        i.itemName.toLowerCase().includes(q) ||
        (i.model || '').toLowerCase().includes(q)
      const matchesC = !category || i.category === category
      return matchesQ && matchesC
    })
  }, [items, search, category])

  const handleSubmit = async (data) => {
    if (editing) await update(editing.id, data)
    else await create(data)
    setModalOpen(false)
    setEditing(null)
  }

  return (
    <div className="min-h-full bg-slate-950 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Header
          onAdd={() => { setEditing(null); setModalOpen(true) }}
          dbPath={dbPath}
        />

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-sm text-rose-300">
            {error}
          </div>
        )}

        <Dashboard items={items} />

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <SearchBar value={search} onChange={setSearch} />
          <CategoryFilter value={category} onChange={setCategory} />
        </div>

        {loading ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-12 text-center text-slate-400">
            Loading inventory…
          </div>
        ) : (
          <InventoryTable
            items={filtered}
            onIncrement={id => adjust(id, +1)}
            onDecrement={id => adjust(id, -1)}
            onEdit={(item) => { setEditing(item); setModalOpen(true) }}
            onDelete={(item) => setPendingDelete(item)}
          />
        )}

        <ItemModal
          open={modalOpen}
          initial={editing}
          onClose={() => { setModalOpen(false); setEditing(null) }}
          onSubmit={handleSubmit}
        />

        <ConfirmDialog
          open={!!pendingDelete}
          title="Delete Item"
          message={pendingDelete ? `Permanently delete "${pendingDelete.itemName}"? This cannot be undone.` : ''}
          onCancel={() => setPendingDelete(null)}
          onConfirm={async () => {
            await remove(pendingDelete.id)
            setPendingDelete(null)
          }}
        />

        <footer className="mt-8 text-center text-xs text-slate-600">
          {isElectron
            ? 'Data is persisted to a local SQLite database in your user data folder.'
            : 'Browser preview — data stored in LocalStorage. Run via Electron for SQLite persistence.'}
        </footer>
      </div>
    </div>
  )
}
