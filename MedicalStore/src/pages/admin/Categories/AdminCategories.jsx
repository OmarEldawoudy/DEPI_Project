import { useState } from 'react'

import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaTimes,
  FaList,
} from 'react-icons/fa'

import { useCategories } from '../../../context/CategoriesContext'

import './AdminCategories.css'

function AdminCategories() {
  const {
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useCategories()

  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    description: '',
  })

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase())
  )

  const openAddForm = () => {
    setEditingCategory(null)

    setFormData({
      name: '',
      description: '',
    })

    setShowForm(true)
  }

  const openEditForm = (category) => {
    setEditingCategory(category)

    setFormData({
      name: category.name,
      description: category.description,
    })

    setShowForm(true)
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const categoryName = formData.name.trim()

    if (!categoryName) return

    const duplicate = categories.some(
      (category) =>
        category.name.toLowerCase() === categoryName.toLowerCase() &&
        category.id !== editingCategory?.id
    )

    if (duplicate) {
      alert('This category already exists.')
      return
    }

    if (editingCategory) {
      updateCategory(editingCategory.id, {
        name: categoryName,
        description: formData.description,
      })
    } else {
      addCategory({
        name: categoryName,
        description: formData.description,
      })
    }

    setShowForm(false)
    setEditingCategory(null)
  }

  const handleDelete = (id) => {
    const category = categories.find(
      (item) => item.id === id
    )

    if (!category) return

    if (category.products > 0) {
      alert(
        'This category has products. Move or remove them before deleting it.'
      )
      return
    }

    if (!window.confirm('Delete this category?')) return

    deleteCategory(id)
  }

  return (
    <div className="admin-categories-page">

      <div className="admin-categories-heading">
        <div>
          <span>STORE MANAGEMENT</span>
          <h1>Categories</h1>
          <p>Organize and manage your store categories.</p>
        </div>

        <button className="add-category-btn" onClick={openAddForm}>
          <FaPlus /> Add Category
        </button>
      </div>

      <div className="category-management-summary">

        <div>
          <FaList />
          <span>Total Categories</span>
          <strong>{categories.length}</strong>
        </div>

        <div>
          <FaList />
          <span>Total Products Assigned</span>

          <strong>
            {categories.reduce(
              (total, item) => total + item.products,
              0
            )}
          </strong>
        </div>

      </div>

      <div className="categories-management-toolbar">
        <FaSearch />

        <input
          type="text"
          placeholder="Search categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="admin-category-grid">

        {filteredCategories.map((category) => (
          <div className="admin-category-card" key={category.id}>

            <div
              className="admin-category-icon"
              style={{ background: category.color }}
            >
              <FaList />
            </div>

            <div className="admin-category-card-content">
              <h3>{category.name}</h3>
              <p>{category.description}</p>
            </div>

            <div className="admin-category-card-footer">
              <span>{category.products} Products</span>

              <div>
                <button
                  className="category-edit-btn"
                  onClick={() => openEditForm(category)}
                  aria-label="Edit category"
                >
                  <FaEdit />
                </button>

                <button
                  className="category-delete-btn"
                  onClick={() => handleDelete(category.id)}
                  aria-label="Delete category"
                >
                  <FaTrash />
                </button>
              </div>
            </div>

          </div>
        ))}

        {filteredCategories.length === 0 && (
          <div className="categories-empty">
            <h3>No Categories Found</h3>
            <p>Try another search term.</p>
          </div>
        )}

      </div>

      {showForm && (
        <div
          className="category-modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="category-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="category-modal-heading">
              <h2>
                {editingCategory ? 'Edit Category' : 'Add Category'}
              </h2>

              <button onClick={() => setShowForm(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>Category Name</label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter category name"
                required
              />

              <label>Description</label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter category description"
                rows="4"
              />

              <div className="category-modal-actions">

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit">
                  {editingCategory ? 'Save Changes' : 'Create Category'}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  )
}

export default AdminCategories