// src/context/CategoriesContext.jsx
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import api, { getError } from '../services/api'
import { useProducts } from './ProductsContext'

const CategoriesContext = createContext()

export function CategoriesProvider({ children }) {
  const { products } = useProducts()
  const [list, setList] = useState([])

  const load = useCallback(async () => {
    // GET /api/Categories is public: the shop's category filter needs it
    // before anyone signs in (8 Dec).
    try {
      const { data } = await api.get('/api/Categories')
      setList(data)
    } catch (e) { toast.error(getError(e)) }
  }, [])

  useEffect(() => { load() }, [load])

  const categories = list.map((c) => ({
    ...c,
    color: c.color || '#e8f5f1',
    products: products.filter((p) => p.category === c.name).length,
  }))

  const addCategory = async (d) => {
    try {
      await api.post('/api/Categories', { name: d.name.trim(), description: d.description.trim(), color: '#e8f5f1' })
      load()
    } catch (e) { toast.error(getError(e)) }
  }

  const updateCategory = async (id, d) => {
    try {
      const old = list.find((c) => c.id === id)
      await api.put(`/api/Categories/${id}`, { ...old, name: d.name.trim(), description: d.description.trim() })
      load()
    } catch (e) { toast.error(getError(e)) }
  }

  const deleteCategory = async (id) => {
    const c = categories.find((x) => x.id === id)
    if (!c || c.products > 0) return false
    try { await api.delete(`/api/Categories/${id}`); load(); return true }
    catch (e) { toast.error(getError(e)); return false }
  }

  return (
    <CategoriesContext.Provider value={{ categories, addCategory, updateCategory, deleteCategory }}>
      {children}
    </CategoriesContext.Provider>
  )
}

export function useCategories() {
  const ctx = useContext(CategoriesContext)
  if (!ctx) throw new Error('useCategories must be used inside CategoriesProvider')
  return ctx
}
