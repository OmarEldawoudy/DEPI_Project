import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

import { toast } from 'react-toastify'

const OrdersContext = createContext()

const initialOrders = [
  {
    id: 'ORD-1024',
    customer: 'Ahmed Mohamed',
    email: 'ahmed@example.com',
    date: 'Nov 15, 2026',
    amount: 1850,
    status: 'Completed',
    payment: 'Cash',
    items: [
      { name: 'Digital Blood Pressure Monitor', quantity: 1, price: 1250 },
      { name: 'Digital Thermometer', quantity: 2, price: 250 },
    ],
  },
  {
    id: 'ORD-1023',
    customer: 'Sara Ali',
    email: 'sara@example.com',
    date: 'Nov 15, 2026',
    amount: 950,
    status: 'Pending',
    payment: 'Cash',
    items: [
      { name: 'Professional Stethoscope', quantity: 1, price: 850 },
    ],
  },
  {
    id: 'ORD-1022',
    customer: 'Omar Hassan',
    email: 'omar@example.com',
    date: 'Nov 14, 2026',
    amount: 3200,
    status: 'Processing',
    payment: 'Card',
    items: [
      { name: 'Digital Blood Pressure Monitor', quantity: 1, price: 1250 },
      { name: 'Pulse Oximeter', quantity: 2, price: 550 },
    ],
  },
  {
    id: 'ORD-1021',
    customer: 'Mona Ibrahim',
    email: 'mona@example.com',
    date: 'Nov 14, 2026',
    amount: 650,
    status: 'Cancelled',
    payment: 'Cash',
    items: [
      { name: 'Medical Face Masks', quantity: 5, price: 120 },
    ],
  },
]

export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState(() => {
    try {
      const savedOrders = localStorage.getItem('medicalStoreOrders')

      return savedOrders
        ? JSON.parse(savedOrders)
        : initialOrders
    } catch (error) {
      console.error('Error loading orders:', error)
      return initialOrders
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(
        'medicalStoreOrders',
        JSON.stringify(orders)
      )
    } catch (error) {
      console.error('Error saving orders:', error)
    }
  }, [orders])

  const addOrder = (orderData) => {
    const newOrder = {
      id: `ORD-${Date.now()}`,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      status: 'Pending',
      ...orderData,
    }

    setOrders((previousOrders) => [
      newOrder,
      ...previousOrders,
    ])

    return newOrder
  }

  const updateOrderStatus = (id, status) => {
    setOrders((previousOrders) =>
      previousOrders.map((order) =>
        order.id === id
          ? { ...order, status }
          : order
      )
    )

    toast.success('Order status updated successfully!')
  }

  const getOrderById = (id) => {
    return orders.find((order) => order.id === id)
  }

  return (
    <OrdersContext.Provider
      value={{
        orders,
        addOrder,
        updateOrderStatus,
        getOrderById,
      }}
    >
      {children}
    </OrdersContext.Provider>
  )
}

export function useOrders() {
  const context = useContext(OrdersContext)

  if (!context) {
    throw new Error('useOrders must be used inside OrdersProvider')
  }

  return context
}