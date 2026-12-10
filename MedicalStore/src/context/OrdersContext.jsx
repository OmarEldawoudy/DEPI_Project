// src/context/OrdersContext.jsx
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import api, { getError } from '../services/api'

const OrdersContext = createContext()

const STATUS = { 1: 'Pending', 2: 'Processing', 3: 'Completed', 4: 'Delivered', 5: 'Cancelled' }
const STATUS_NUM = { Pending: 1, Processing: 2, Completed: 3, Delivered: 4, Cancelled: 5 }
const PAYMENT = { 1: 'Cash', 2: 'Card', 3: 'Bank Transfer' }

const mapOrder = (o) => ({
  id: o.orderNumber,   // string, the admin page calls order.id.toLowerCase()
  dbId: o.id,          // numeric id used for API calls
  orderNumber: o.orderNumber,
  customer: o.customerName,
  email: o.email,
  phone: o.phone,
  city: o.city,
  address: o.shippingAddress,
  date: new Date(o.orderDateUtc).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  amount: o.total,
  subtotal: o.subtotal,
  shippingCost: o.shippingCost,
  status: typeof o.status === 'number' ? STATUS[o.status] : o.status,
  payment: typeof o.paymentMethod === 'number' ? PAYMENT[o.paymentMethod] : o.paymentMethod,
  // The API now sends orderItems. Older versions sent items. Accept both.
  items: (o.orderItems || o.items || []).map((i) => ({
    name: i.productName,
    quantity: i.quantity,
    price: i.unitPrice,
    batches: (i.batches || []).map((b) => ({ id: b.id, batchNumber: b.batchNumber, quantity: b.quantity })),
  })),
})

export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState([])

  const load = useCallback(async () => {
    const token = localStorage.getItem('token')
    if (!token) return
    try {
      const user = JSON.parse(localStorage.getItem('user') || 'null')
      const isAdmin = user?.role === 1 || user?.role === 'Admin'
      const { data } = await api.get(isAdmin ? '/api/Orders' : '/api/Orders/my-orders')
      setOrders(data.map(mapOrder))
    } catch (e) { toast.error(getError(e)) }
  }, [])

  useEffect(() => { load() }, [load])

  // Now async: use `const newOrder = await addOrder({...})` in Checkout
  const addOrder = async (d) => {
    const { data } = await api.post('/api/Orders', {
      customerName: d.customer,
      email: d.email,
      phone: d.phone,
      city: d.city,
      shippingAddress: d.address,
      notes: d.notes || null,
      orderType: d.orderType ?? 1,  // 1 = Retail, 2 = Wholesale (approved wholesale account only)
      paymentMethod: 1,    // CashOnDelivery
      items: d.items.map((i) => ({ productId: i.productId ?? i.id, quantity: i.quantity })),
    })
    const order = mapOrder(data)
    setOrders((prev) => [order, ...prev])
    return order
  }

  const updateOrderStatus = async (id, status) => {
    try {
      const target = orders.find((o) => o.id === id)
      await api.put(`/api/Orders/${target?.dbId ?? id}/status`, { status: STATUS_NUM[status] })
      toast.success('Order status updated successfully!')
      load()
    } catch (e) { toast.error(getError(e)) }
  }

  // Admin only. Allowed for Pending / Processing orders. The API restores the stock.
  const cancelOrder = async (id) => {
    try {
      const target = orders.find((o) => o.id === id)
      await api.post(`/api/Orders/${target?.dbId ?? id}/cancel`)
      toast.success('Order cancelled and stock restored.')
      await load()
    } catch (e) { toast.error(getError(e)) }
  }

  // Admin only. Allowed for Completed / Delivered orders.
  // batchId = the sold batch row (item.batches[].id). Good items go back to stock, damaged ones do not.
  const returnItems = async (batchId, goodQuantity, damagedQuantity, notes) => {
    try {
      await api.post('/api/StockMovements/returns', {
        orderItemBatchId: batchId,
        goodQuantity,
        damagedQuantity,
        notes: notes || null,
      })
      toast.success('Return recorded.')
      await load()
    } catch (e) { toast.error(getError(e)) }
  }

  const getOrderById = (id) => orders.find((o) => o.id === id)

  return (
    <OrdersContext.Provider value={{ orders, addOrder, updateOrderStatus, cancelOrder, returnItems, getOrderById, reloadOrders: load }}>
      {children}
    </OrdersContext.Provider>
  )
}

export function useOrders() {
  const ctx = useContext(OrdersContext)
  if (!ctx) throw new Error('useOrders must be used inside OrdersProvider')
  return ctx
}
