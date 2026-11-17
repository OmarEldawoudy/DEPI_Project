import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

import { useProducts } from './ProductsContext'

const CategoriesContext = createContext()

const initialCategories = [
  {
    id: 1,
    name: 'Medical Devices',
    description: 'Digital medical devices and monitoring equipment.',
    color: '#e8f5f1',
  },
  {
    id: 2,
    name: 'Medical Equipment',
    description: 'Professional medical and clinical equipment.',
    color: '#eaf1ff',
  },
  {
    id: 3,
    name: 'First Aid',
    description: 'First aid kits and emergency medical supplies.',
    color: '#fff1e8',
  },
  {
    id: 4,
    name: 'Personal Care',
    description: 'Personal hygiene and protection products.',
    color: '#f2edff',
  },
]

export function CategoriesProvider({ children }) {
  const { products, updateProduct } = useProducts()

  const [categoriesList, setCategoriesList] = useState(() => {
    try {
      const savedCategories = localStorage.getItem(
        'medicalStoreCategories'
      )

      return savedCategories
        ? JSON.parse(savedCategories)
        : initialCategories
    } catch (error) {
      console.error('Error loading categories:', error)
      return initialCategories
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(
        'medicalStoreCategories',
        JSON.stringify(categoriesList)
      )
    } catch (error) {
      console.error('Error saving categories:', error)
    }
  }, [categoriesList])

  // Calculate products count for every category
  const categories = categoriesList.map((category) => ({
    ...category,
    products: products.filter(
      (product) => product.category === category.name
    ).length,
  }))

  const addCategory = (categoryData) => {
    const newCategory = {
      id: Date.now(),
      name: categoryData.name.trim(),
      description: categoryData.description.trim(),
      color: '#e8f5f1',
    }

    setCategoriesList((previous) => [
      ...previous,
      newCategory,
    ])

    return newCategory
  }

  const updateCategory = (id, updatedData) => {
    const oldCategory = categoriesList.find(
      (category) => category.id === id
    )

    if (!oldCategory) return

    const newName = updatedData.name.trim()

    // Update products that belong to the renamed category
    if (oldCategory.name !== newName) {
      products.forEach((product) => {
        if (product.category === oldCategory.name) {
          updateProduct(product.id, {
            category: newName,
          })
        }
      })
    }

    setCategoriesList((previous) =>
      previous.map((category) =>
        category.id === id
          ? {
              ...category,
              name: newName,
              description: updatedData.description.trim(),
            }
          : category
      )
    )
  }

  const deleteCategory = (id) => {
    const category = categories.find(
      (item) => item.id === id
    )

    if (!category || category.products > 0) {
      return false
    }

    setCategoriesList((previous) =>
      previous.filter((item) => item.id !== id)
    )

    return true
  }

  return (
    <CategoriesContext.Provider
      value={{
        categories,
        addCategory,
        updateCategory,
        deleteCategory,
      }}
    >
      {children}
    </CategoriesContext.Provider>
  )
}

export function useCategories() {
  const context = useContext(CategoriesContext)

  if (!context) {
    throw new Error(
      'useCategories must be used inside CategoriesProvider'
    )
  }

  return context
}