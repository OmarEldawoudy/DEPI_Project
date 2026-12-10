import { useState } from 'react'

import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaCheck,
  FaTimes,
  FaBox,
} from 'react-icons/fa'

import { toast } from 'react-toastify'

import { getError } from '../../../services/api'
import { useProducts } from '../../../context/ProductsContext'
import { useCategories } from '../../../context/CategoriesContext'

import './AdminProducts.css'

function AdminProducts() {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductApproval,
    uploadProductImage,
  } = useProducts()

  const { categories } = useCategories()

  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All Products')
  const [selectedStatus, setSelectedStatus] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  const emptyForm = {
    name: '',
    category: categories[0]?.name || '',
    price: '',
    oldPrice: '',
    wholesalePrice: '',
    wholesaleMinQuantity: '',
    stock: '',
    image: '',
    description: '',
  }

  const [formData, setFormData] = useState(emptyForm)

  // Image upload (8 Dec): the file is sent after the product is saved,
  // because the upload endpoint needs the product id.
  const [imageFile, setImageFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  // Filter Products
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase())

    const matchesCategory =
      selectedCategory === 'All Products' ||
      product.category === selectedCategory

    const matchesStatus =
      selectedStatus === 'All' ||
      (selectedStatus === 'Approved' && product.isApproved) ||
      (selectedStatus === 'Pending' && !product.isApproved)

    return matchesSearch && matchesCategory && matchesStatus
  })

  // Open Add Form
  const handleAddProduct = () => {
    setEditingProduct(null)

    setFormData({
      ...emptyForm,
      category: categories[0]?.name || '',
    })

    setShowForm(true)
  }

  // Open Edit Form
  const handleEditProduct = (product) => {
    setEditingProduct(product)

    setFormData({
      name: product.name,
      category: product.category,
      price: product.price,
      oldPrice: product.oldPrice || '',
      wholesalePrice: product.wholesalePrice || '',
      wholesaleMinQuantity: product.wholesaleMinQuantity || '',
      stock: product.stock,
      image: product.image,
      description: product.description || '',
    })

    setShowForm(true)
  }

  // Handle Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Save Product (create or update), then upload the chosen image if any.
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!categories.some((category) => category.name === formData.category)) {
      window.alert('Please select a valid product category.')
      return
    }

    const productData = {
      name: formData.name.trim(),
      category: formData.category,
      price: Number(formData.price),
      oldPrice: formData.oldPrice ? Number(formData.oldPrice) : null,
      wholesalePrice: formData.wholesalePrice
        ? Number(formData.wholesalePrice)
        : null,
      wholesaleMinQuantity: formData.wholesaleMinQuantity
        ? Number(formData.wholesaleMinQuantity)
        : 1,
      stock: Number(formData.stock),
      image: formData.image.trim(),
      description: formData.description.trim(),
    }

    setUploading(true)

    try {
      let savedId = editingProduct?.id || null

      if (editingProduct) {
        await updateProduct(editingProduct.id, productData)
      } else {
        const created = await addProduct(productData)
        savedId = created?.id || null
      }

      if (imageFile && savedId) {
        try {
          const imageUrl = await uploadProductImage(savedId, imageFile)
          setFormData((previous) => ({ ...previous, image: imageUrl }))
          toast.success('Image uploaded.')
        } catch (error) {
          toast.error(getError(error))
        }
      }

      setShowForm(false)
      setFormData(emptyForm)
      setEditingProduct(null)
      setImageFile(null)
    } finally {
      setUploading(false)
    }
  }

  // Delete Product
  const handleDeleteProduct = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    )

    if (!confirmed) return

    deleteProduct(id)
  }

  // Approve / Disable Product
  const handleToggleApproval = (id) => {
    toggleProductApproval(id)
  }

  return (
    <div className="admin-products-page">

      {/* Heading */}
      <div className="admin-products-heading">
        <div>
          <span>STORE MANAGEMENT</span>
          <h1>Products</h1>
          <p>Manage your store products and availability.</p>
        </div>

        <button
          className="add-product-btn"
          onClick={handleAddProduct}
        >
          <FaPlus />
          Add Product
        </button>
      </div>

      {/* Statistics */}
      <div className="product-management-stats">

        <div>
          <span>Total Products</span>
          <strong>{products.length}</strong>
        </div>

        <div>
          <span>Approved</span>
          <strong>
            {products.filter((product) => product.isApproved).length}
          </strong>
        </div>

        <div>
          <span>Pending Approval</span>
          <strong>
            {products.filter((product) => !product.isApproved).length}
          </strong>
        </div>

      </div>

      {/* Filters */}
      <div className="products-management-toolbar">

        <div className="admin-product-search">
          <FaSearch />

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="All Products">All Products</option>

          {categories.map((category) => (
            <option key={category.id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Approved">Approved</option>
          <option value="Pending">Pending</option>
        </select>

      </div>

      {/* Products Table */}
      <div className="admin-products-table-container">

        <div className="admin-products-table-heading">
          <h3>Product List</h3>
          <span>{filteredProducts.length} Products Found</span>
        </div>

        <div className="admin-products-table-scroll">

          <table className="admin-products-table">

            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredProducts.map((product) => (

                <tr key={product.id}>

                  <td>
                    <div className="admin-product-info">

                      <img
                        src={product.image}
                        alt={product.name}
                      />

                      <strong>{product.name}</strong>

                    </div>
                  </td>

                  <td>{product.category}</td>

                  <td className="admin-product-price">
                    {product.price.toLocaleString('en-US')} EGP
                  </td>

                  <td>
                    <span className={
                      product.stock <= 5
                        ? 'stock-warning'
                        : 'stock-normal'
                    }>
                      {product.stock} Units
                    </span>
                  </td>

                  <td>
                    <span className={
                      product.isApproved
                        ? 'product-approved'
                        : 'product-pending'
                    }>
                      {product.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </td>

                  <td>
                    <div className="admin-product-actions">

                      <button
                        className="edit-product-action"
                        onClick={() => handleEditProduct(product)}
                        title="Edit Product"
                      >
                        <FaEdit />
                      </button>

                      <button
                        className={
                          product.isApproved
                            ? 'disable-product-action'
                            : 'approve-product-action'
                        }
                        onClick={() => handleToggleApproval(product.id)}
                        title={
                          product.isApproved
                            ? 'Disable Product'
                            : 'Approve Product'
                        }
                      >
                        {product.isApproved ? <FaTimes /> : <FaCheck />}
                      </button>

                      <button
                        className="delete-product-action"
                        onClick={() => handleDeleteProduct(product.id)}
                        title="Delete Product"
                      >
                        <FaTrash />
                      </button>

                    </div>
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

          {filteredProducts.length === 0 && (
            <div className="admin-products-empty">
              <FaBox />
              <h3>No Products Found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          )}

        </div>

      </div>

      {/* Add / Edit Modal */}
      {showForm && (

        <div
          className="product-form-overlay"
          onClick={() => setShowForm(false)}
        >

          <div
            className="product-form-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="product-form-heading">

              <div>
                <span>PRODUCT MANAGEMENT</span>

                <h2>
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
              </div>

              <button
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <FaTimes />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="product-form-grid">

                <div className="product-form-field">
                  <label>Product Name</label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter product name"
                    required
                  />
                </div>

                <div className="product-form-field">
                  <label>Category</label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="" disabled>
                      Select a category
                    </option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="product-form-field">
                  <label>Price (EGP)</label>

                  <input
                    type="number"
                    name="price"
                    min="1"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="Enter price"
                    required
                  />
                </div>

                <div className="product-form-field">
                  <label>Old Price (EGP)</label>

                  <input
                    type="number"
                    name="oldPrice"
                    min="0"
                    value={formData.oldPrice}
                    onChange={handleInputChange}
                    placeholder="Optional"
                  />
                </div>

                <div className="product-form-field">
                  <label>Wholesale Price (EGP)</label>

                  <input
                    type="number"
                    name="wholesalePrice"
                    min="0"
                    step="0.01"
                    value={formData.wholesalePrice}
                    onChange={handleInputChange}
                    placeholder="Optional"
                  />
                </div>

                <div className="product-form-field">
                  <label>Wholesale Minimum Quantity</label>

                  <input
                    type="number"
                    name="wholesaleMinQuantity"
                    min="1"
                    value={formData.wholesaleMinQuantity}
                    onChange={handleInputChange}
                    placeholder="Default 1"
                  />
                </div>

                <div className="product-form-field">
                  <label>Stock Quantity</label>

                  <input
                    type="number"
                    name="stock"
                    min="0"
                    value={formData.stock}
                    onChange={handleInputChange}
                    placeholder="Enter stock"
                    required
                  />
                </div>

                <div className="product-form-field">
                  <label>Product Image URL</label>

                  <input
                    type="url"
                    name="image"
                    value={formData.image}
                    onChange={handleInputChange}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="product-form-field">
                  <label>Or Upload An Image File</label>

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  />

                  <small>
                    {imageFile
                      ? `Selected: ${imageFile.name} (uploaded when you save)`
                      : 'JPG, PNG or WEBP, up to 5 MB. The uploaded file replaces the URL above.'}
                  </small>
                </div>

                <div className="product-form-field full-width">
                  <label>Description</label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Write product description..."
                    rows="4"
                  />
                </div>

              </div>

              <div className="product-form-actions">

                <button
                  type="button"
                  className="cancel-product-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-product-btn"
                  disabled={categories.length === 0}
                >
                  {editingProduct ? 'Save Changes' : 'Add Product'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  )
}

export default AdminProducts