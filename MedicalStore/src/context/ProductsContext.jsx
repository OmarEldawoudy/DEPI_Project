// src/context/ProductsContext.jsx  (same hook API: products, addProduct, updateProduct, deleteProduct, toggleProductApproval)
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import api, { getError } from '../services/api'
import * as apiModule from '../services/api'

const ProductsContext = createContext()

// Uploaded images are stored as /uploads/... on the API, so the browser needs
// the API address in front of them (8 Dec). The address itself is set once, in
// .env; api.js exports it, and the fallback below keeps this file working even
// if an older api.js is still in place.

const API_BASE = (
  apiModule.API_BASE ||
  import.meta.env.VITE_API_URL ||
  'http://localhost:5091'
).replace(/\/+$/, '')

const withApiBase = (url) => {
  if (!url) return url
  return url.startsWith('/') ? `${API_BASE}${url}` : url
}

// API product -> the shape your pages already use
const mapProduct = (p) => ({
  id: p.id,
  name: p.name,
  sku: p.sku,
  category: p.categoryName,
  price: p.price,
  oldPrice: p.oldPrice ?? undefined,
  image: withApiBase(p.imageUrl),
  description: p.description,
  specifications: p.specifications || [],
  badge: p.badge,
  rating: p.rating ?? 0,
  reviews: p.reviewsCount ?? 0,
  wholesalePrice: p.wholesalePrice ?? null,
  wholesaleMinQuantity: p.wholesaleMinQuantity ?? 1,
  stock: p.stock ?? 0,            // real units left, summed from active batches by the API
  isApproved: p.isApproved ?? true, // GET /api/Products returns approved products only
})

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  // Kept so a page can say the API is unreachable instead of showing an
  // empty catalogue (8 Dec).
  const [error, setError] = useState('')

  const loadProducts = useCallback(async () => {
    // GET /api/Products is public, so a visitor who is not signed in still
    // gets the catalogue (the details page reads from this list). Only the
    // admin-only pending call needs a session (8 Dec).
    try {
      setError('')
      const { data } = await api.get('/api/Products')
      // The API answers with a plain array. Tolerate an envelope as well, so a
      // shape change can never empty every page (8 Dec, night).
      const rows = Array.isArray(data) ? data : data?.items || []
      let list = rows.map(mapProduct)
      const user = JSON.parse(localStorage.getItem('user') || 'null')
      const signedIn = Boolean(localStorage.getItem('token'))
      if (signedIn && (user?.role === 1 || user?.role === 'Admin')) {
        // The pending list is an admin extra. If it fails, keep the public
        // catalogue instead of leaving the whole shop empty (8 Dec, night).
        try {
          const pending = await api.get('/api/Products/pending')
          list = [...list, ...pending.data.map((p) => ({ ...mapProduct(p), isApproved: false }))]
        } catch (e) {
          toast.error(getError(e))
        }
      }
      setProducts(list)
    } catch (e) {
      const message = getError(e)
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadProducts() }, [loadProducts])

  const toDto = (d, categoryId) => ({
    name: d.name,
    sku: d.sku || `SKU-${Date.now()}`,
    description: d.description,
    price: d.price,
    oldPrice: d.oldPrice,
    imageUrl: d.image,
    unitOfMeasure: 'Piece',
    wholesalePrice: d.wholesalePrice ?? null,
    wholesaleMinQuantity: d.wholesaleMinQuantity ?? 1,
    categoryId,
    specifications: d.specifications || [],
  })

  // needs categories to find categoryId by name
  const findCategoryId = async (name) => {
    const { data } = await api.get('/api/Categories')
    return data.find((c) => c.name === name)?.id
  }

  // Returns the created product so the page can upload its image next.
  const addProduct = async (d) => {
    try {
      const { data } = await api.post('/api/Products', toDto(d, await findCategoryId(d.category)))
      toast.success('Product added. Waiting for approval.')
      loadProducts()
      return data
    } catch (e) { toast.error(getError(e)); return null }
  }

  const updateProduct = async (id, d) => {
    try {
      const old = products.find((p) => p.id === id)
      const merged = { ...old, ...d }
      await api.put(`/api/Products/${id}`, toDto(merged, await findCategoryId(merged.category)))
      loadProducts()
      return true
    } catch (e) { toast.error(getError(e)); return false }
  }

  const deleteProduct = async (id) => {
    try { await api.delete(`/api/Products/${id}`); loadProducts() }
    catch (e) { toast.error(getError(e)) }
  }

  const toggleProductApproval = async (id) => {
    try { await api.patch(`/api/Products/${id}/approve`); loadProducts() }
    catch (e) { toast.error(getError(e)) }
  }

  // Server-side search + paging. The API filters and pages, the page only
  // receives the products it shows. Items come back in the same shape.
  const searchProducts = useCallback(async (params) => {
    const { data } = await api.get('/api/Products/search', { params })
    return {
      items: (data.items || []).map(mapProduct),
      total: data.total ?? 0,
      page: data.page ?? 1,
      pageSize: data.pageSize ?? 0,
      totalPages: data.totalPages ?? 0,
    }
  }, [])

  // One image file for one product. The API saves it and returns its URL.
  const uploadProductImage = async (id, file) => {
    const body = new FormData()
    body.append('file', file)
    const { data } = await api.post(`/api/Products/${id}/image`, body)
    return data.imageUrl
  }

  return (
    <ProductsContext.Provider
      value={{ products, loading, error, reloadProducts: loadProducts, addProduct, updateProduct, deleteProduct, toggleProductApproval, searchProducts, uploadProductImage }}
    >
      {children}
    </ProductsContext.Provider>
  )
}

export function useProducts() {
  const ctx = useContext(ProductsContext)
  if (!ctx) throw new Error('useProducts must be used inside ProductsProvider')
  return ctx
}
