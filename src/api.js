const fallback = (() => {
  const KEY = 'inventory-fallback-v1'
  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
  }
  const save = (items) => localStorage.setItem(KEY, JSON.stringify(items))
  const nextId = () => Math.max(0, ...load().map(i => Number(i.id) || 0)) + 1

  return {
    list: async () => load(),
    create: async (item) => {
      const items = load()
      const created = { id: nextId(), ...item }
      items.push(created); save(items)
      return created
    },
    update: async (id, patch) => {
      const items = load()
      const idx = items.findIndex(i => i.id === id)
      if (idx === -1) throw new Error('Not found')
      items[idx] = { ...items[idx], ...patch }
      save(items)
      return items[idx]
    },
    delete: async (id) => {
      const items = load().filter(i => i.id !== id)
      save(items)
      return true
    },
    adjust: async (id, delta) => {
      const items = load()
      const idx = items.findIndex(i => i.id === id)
      if (idx === -1) throw new Error('Not found')
      items[idx].currentQuantity = Math.max(0, items[idx].currentQuantity + delta)
      save(items)
      return items[idx]
    },
    dbPath: async () => 'LocalStorage (browser preview only)',
  }
})()

export const api = (typeof window !== 'undefined' && window.inventory) ? window.inventory : fallback
export const isElectron = !!(typeof window !== 'undefined' && window.inventory)
