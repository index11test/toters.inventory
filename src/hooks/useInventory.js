import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'

export function useInventory() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const reload = useCallback(async () => {
    try {
      setError(null)
      const data = await api.list()
      setItems(data)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { reload() }, [reload])

  const adjust = async (id, delta) => {
    setItems(prev => prev.map(i =>
      i.id === id ? { ...i, currentQuantity: Math.max(0, i.currentQuantity + delta) } : i
    ))
    try {
      await api.adjust(id, delta)
    } catch (e) {
      setError(e.message || String(e))
      reload()
    }
  }

  const create = async (data) => {
    const created = await api.create(data)
    setItems(prev => [...prev, created])
    return created
  }

  const update = async (id, patch) => {
    const updated = await api.update(id, patch)
    setItems(prev => prev.map(i => (i.id === id ? updated : i)))
    return updated
  }

  const remove = async (id) => {
    await api.delete(id)
    setItems(prev => prev.filter(i => i.id !== id))
  }

  return { items, loading, error, reload, adjust, create, update, remove }
}
