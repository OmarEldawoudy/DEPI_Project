import { createContext, useContext, useEffect, useState } from 'react'
import { toast } from 'react-toastify'

import { useProducts } from './ProductsContext'

const CartContext = createContext()

const FREE_SHIPPING_LIMIT = 2000
const SHIPPING_FEE = 50

export function CartProvider({ children }) {
  const { products } = useProducts()

  // Load cart data from localStorage
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem('medicalStoreCart')
      return savedCart ? JSON.parse(savedCart) : []
    } catch (error) {
      console.error('Error loading cart:', error)
      return []
    }
  })

  // Save cart data whenever cartItems changes
  useEffect(() => {
    try {
      localStorage.setItem('medicalStoreCart', JSON.stringify(cartItems))
    } catch (error) {
      console.error('Error saving cart:', error)
    }
  }, [cartItems])

  // Get the latest product information
  const getLiveProduct = (productId) => {
    return products.find((product) => product.id === productId)
  }

  // Add product to cart
  const addToCart = (product, quantity = 1) => {
    const liveProduct = getLiveProduct(product.id)

    if (!liveProduct || !liveProduct.isApproved) {
      toast.error('This product is currently unavailable.')
      return
    }

    const availableStock = liveProduct.stock ?? 0

    if (availableStock <= 0) {
      toast.error('This product is out of stock.')
      return
    }

    const existingProduct = cartItems.find(
      (item) => item.id === product.id
    )

    const currentQuantity = existingProduct
      ? existingProduct.quantity
      : 0

    if (currentQuantity + quantity > availableStock) {
      toast.warning(
        `Only ${availableStock} items are available in stock.`
      )
      return
    }

    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.id === product.id
      )

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                ...liveProduct,
                quantity: item.quantity + quantity,
              }
            : item
        )
      }

      return [
        ...currentItems,
        { ...liveProduct, quantity },
      ]
    })

    toast.success('Product added to cart successfully!')
  }

  // Remove product from cart
  const removeFromCart = (productId) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.id !== productId)
    )
  }

  // Update product quantity
  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return

    const liveProduct = getLiveProduct(productId)

    if (!liveProduct || !liveProduct.isApproved) {
      toast.error('This product is currently unavailable.')
      return
    }

    const availableStock = liveProduct.stock ?? 0

    if (newQuantity > availableStock) {
      toast.warning(
        `Only ${availableStock} items are available in stock.`
      )
      return
    }

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.id === productId
          ? {
              ...item,
              ...liveProduct,
              quantity: newQuantity,
            }
          : item
      )
    )
  }

  // Clear all cart items
  const clearCart = () => {
    setCartItems([])
  }

  // Check whether all cart items are available
  const isCartValid = cartItems.every((item) => {
    const liveProduct = getLiveProduct(item.id)

    return (
      liveProduct &&
      liveProduct.isApproved &&
      (liveProduct.stock ?? 0) >= item.quantity
    )
  })

  // Calculate total products quantity
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  )

  // Calculate subtotal using the latest product prices
  const cartTotal = cartItems.reduce((total, item) => {
    const liveProduct = getLiveProduct(item.id)
    const currentPrice = liveProduct?.price ?? item.price

    return total + currentPrice * item.quantity
  }, 0)

  // Calculate shipping cost
  const shippingCost =
    cartTotal >= FREE_SHIPPING_LIMIT ? 0 : SHIPPING_FEE

  // Calculate final total
  const finalTotal = cartTotal + shippingCost

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
        shippingCost,
        finalTotal,
        isCartValid,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}