import { createContext, useContext, useEffect, useState } from 'react'
import { productsData } from '../data/products'

const ProductsContext = createContext()

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState(() => {
    try {
      const savedProducts = localStorage.getItem('medicalStoreProducts')

      if (savedProducts) {
        return JSON.parse(savedProducts)
      }

      return productsData.map((product) => ({
        ...product,
        isApproved: product.isApproved ?? true,
        stock: product.stock ?? 20,
      }))
    } catch (error) {
      console.error('Error loading products:', error)
      return productsData
    }
  })

  // Save products whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(
        'medicalStoreProducts',
        JSON.stringify(products)
      )
    } catch (error) {
      console.error('Error saving products:', error)
    }
  }, [products])

  // Add Product
  const addProduct = (productData) => {
    const newProduct = {
      id: Date.now(),
      ...productData,
      rating: 0,
      reviews: 0,
      isApproved: false,
      badge: 'New',
      specifications: [],
    }

    setProducts((previous) => [...previous, newProduct])
  }

  // Update Product
  const updateProduct = (id, updatedData) => {
    setProducts((previous) =>
      previous.map((product) =>
        product.id === id
          ? { ...product, ...updatedData }
          : product
      )
    )
  }

  // Delete Product
  const deleteProduct = (id) => {
    setProducts((previous) =>
      previous.filter((product) => product.id !== id)
    )
  }

  // Approve / Disable Product
  const toggleProductApproval = (id) => {
    setProducts((previous) =>
      previous.map((product) =>
        product.id === id
          ? { ...product, isApproved: !product.isApproved }
          : product
      )
    )
  }

  return (
    <ProductsContext.Provider
      value={{
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductApproval,
      }}
    >
      {children}
    </ProductsContext.Provider>
  )
}

export function useProducts() {
  const context = useContext(ProductsContext)

  if (!context) {
    throw new Error('useProducts must be used inside ProductsProvider')
  }

  return context
}