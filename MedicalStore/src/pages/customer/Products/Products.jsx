import { useEffect, useState } from 'react'

import { Link, useSearchParams } from 'react-router-dom'

import {
  FaSearch,
  FaShoppingCart,
  FaStar,
  FaSlidersH,
  FaTimes,
  FaBoxOpen,
  FaCheckCircle,
} from 'react-icons/fa'

import { toast } from 'react-toastify'

import { getError } from '../../../services/api'
import { useCart } from '../../../context/CartContext'
import { useProducts } from '../../../context/ProductsContext'
import { useCategories } from '../../../context/CategoriesContext'

import './Products.css'

function Products() {
  const { addToCart } = useCart()
  const { loading, searchProducts } = useProducts()
  const { categories } = useCategories()

  const [searchParams, setSearchParams] = useSearchParams()

  const categoryNames = categories.map((category) => category.name)

  const [searchTerm, setSearchTerm] = useState(
    searchParams.get('search') || ''
  )

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'All Products'
  )

  const [sortOption, setSortOption] = useState('default')

  // Sync filters with URL
  useEffect(() => {
    setSearchTerm(searchParams.get('search') || '')

    const category = searchParams.get('category')

    setSelectedCategory(
      categoryNames.includes(category) ? category : 'All Products'
    )
  }, [searchParams, categoryNames.join('|')])

  // Select category and update URL
  const handleSelectCategory = (category) => {
    setSelectedCategory(category)

    setSearchParams((previous) => {
      const params = new URLSearchParams(previous)

      if (category === 'All Products') {
        params.delete('category')
      } else {
        params.set('category', category)
      }

      return params
    })
  }

  // Add product to cart
  const handleAddToCart = (product) => {
    addToCart(product)
  }

  // Server-side search, sort and paging (8 Dec).
  // The API filters and pages, so the browser only holds one page.
  const PAGE_SIZE = 9

  const [page, setPage] = useState(1)

  const [serverPage, setServerPage] = useState({
    items: [],
    total: 0,
    totalPages: 0,
  })

  const [serverLoading, setServerLoading] = useState(true)

  const selectedCategoryId = categories.find(
    (category) => category.name === selectedCategory
  )?.id

  // A new search, category or sort starts again from the first page.
  useEffect(() => {
    setPage(1)
  }, [searchTerm, selectedCategory, sortOption])

  useEffect(() => {
    let active = true

    setServerLoading(true)

    // Small wait, so typing does not send a request per keystroke.
    const timer = setTimeout(async () => {
      try {
        const result = await searchProducts({
          search: searchTerm.trim() || undefined,
          categoryId: selectedCategoryId,
          sort: sortOption,
          page,
          pageSize: PAGE_SIZE,
        })

        if (active) setServerPage(result)
      } catch (error) {
        if (active) toast.error(getError(error))
      } finally {
        if (active) setServerLoading(false)
      }
    }, 300)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [searchTerm, selectedCategoryId, sortOption, page, searchProducts])

  const filteredProducts = serverPage.items

  const displayLoading = loading || serverLoading

  // Check active filters
  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    selectedCategory !== 'All Products'

  // Clear all filters
  const handleClearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('All Products')
    setSortOption('default')
    setSearchParams({})
  }

  // Remove category filter
  const handleClearCategory = () => {
    setSelectedCategory('All Products')

    setSearchParams((previous) => {
      const params = new URLSearchParams(previous)
      params.delete('category')
      return params
    })
  }

  // Remove search filter
  const handleClearSearch = () => {
    setSearchTerm('')

    setSearchParams((previous) => {
      const params = new URLSearchParams(previous)
      params.delete('search')
      return params
    })
  }

  return (
    <section className="products-page">
      <div className="products-container">

        {/* Page Heading */}

        <div className="products-heading">

          <div className="products-heading-content">

            <span className="section-subtitle">
              YOUR HEALTHCARE DESTINATION
            </span>

            <h1>Medical Products</h1>

            <p>
              Explore reliable medical supplies and equipment
              selected to support your health and everyday care.
            </p>

          </div>

          <div className="products-count">

            <FaBoxOpen />

            <div>
              <strong>{serverPage.total}</strong>
              <span>Available Products</span>
            </div>

          </div>

        </div>

        <div className="products-content">

          {/* Sidebar */}

          <aside className="products-sidebar">

            <div className="filter-heading">

              <div className="filter-heading-icon">
                <FaSlidersH />
              </div>

              <div>
                <h3>Filters</h3>
                <span>Find what you need</span>
              </div>

            </div>

            {/* Categories Filter */}

            <div className="filter-section">

              <div className="filter-section-heading">
                <h4>Categories</h4>
                <span>{categories.length + 1}</span>
              </div>

              <div className="category-list">

                <button
                  type="button"
                  className={
                    selectedCategory === 'All Products' ? 'active' : ''
                  }
                  onClick={() => handleSelectCategory('All Products')}
                >
                  <span>All Products</span>
                  <span className="category-arrow">›</span>
                </button>

                {categories.map((category) => (

                  <button
                    type="button"
                    key={category.id}
                    className={
                      selectedCategory === category.name ? 'active' : ''
                    }
                    onClick={() => handleSelectCategory(category.name)}
                  >
                    <span>{category.name}</span>
                    <span className="category-arrow">›</span>
                  </button>

                ))}

              </div>

            </div>

            {/* Search Filter */}

            <div className="filter-section">

              <h4>Search Products</h4>

              <div className="sidebar-search">

                <FaSearch />

                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                {searchTerm && (

                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="Clear search"
                  >
                    <FaTimes />
                  </button>

                )}

              </div>

              <small className="search-hint">
                Search by product name
              </small>

            </div>

            {/* Clear Filters */}

            <button
              type="button"
              className="clear-filters"
              onClick={handleClearFilters}
              disabled={!hasActiveFilters && sortOption === 'default'}
            >
              <FaTimes />
              Clear All Filters
            </button>

            <div className="sidebar-help">

              <FaCheckCircle />

              <p>
                All displayed products are approved and available
                for purchase.
              </p>

            </div>

          </aside>

          {/* Products Main */}

          <div className="products-main">

            {/* Toolbar */}

            <div className="products-toolbar">

              <div className="products-toolbar-info">

                <span className="toolbar-label">
                  PRODUCT CATALOG
                </span>

                <p>
                  Showing <strong>{filteredProducts.length}</strong> of{' '}
                  <strong>{serverPage.total}</strong>{' '}
                  {serverPage.total === 1 ? 'product' : 'products'}
                </p>

              </div>

              <div className="products-sort">

                <label htmlFor="products-sort">
                  Sort by
                </label>

                <select
                  id="products-sort"
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                >
                  <option value="default">Recommended</option>
                  <option value="low-high">Price: Low to High</option>
                  <option value="high-low">Price: High to Low</option>
                </select>

              </div>

            </div>

            {/* Active Filters */}

            {hasActiveFilters && (

              <div className="active-filters">

                <span>Active Filters:</span>

                {selectedCategory !== 'All Products' && (

                  <button
                    type="button"
                    onClick={handleClearCategory}
                  >
                    {selectedCategory}
                    <FaTimes />
                  </button>

                )}

                {searchTerm.trim() !== '' && (

                  <button
                    type="button"
                    onClick={handleClearSearch}
                  >
                    Search: {searchTerm}
                    <FaTimes />
                  </button>

                )}

                <button
                  type="button"
                  className="remove-all-filters"
                  onClick={handleClearFilters}
                >
                  Clear All
                </button>

              </div>

            )}

            {/* Products Grid */}

            {displayLoading ? (

              <div className="no-products">

                <div className="no-products-icon">
                  <FaBoxOpen />
                </div>

                <h3>Loading Products</h3>

                <p>
                  Getting the latest products from the store...
                </p>

              </div>

            ) : filteredProducts.length > 0 ? (

              <div className="products-grid">

                {filteredProducts.map((product) => {

                  const availableStock = product.stock ?? 0

                  const isOutOfStock = availableStock <= 0

                  const hasDiscount =
                    product.oldPrice &&
                    Number(product.oldPrice) > Number(product.price)

                  const discountPercentage = hasDiscount
                    ? Math.round(
                      ((Number(product.oldPrice) - Number(product.price)) /
                        Number(product.oldPrice)) *
                      100
                    )
                    : 0

                  return (

                    <div className="product-card" key={product.id}>

                      {/* Product Image */}

                      <div className="product-image">

                        {product.badge && (

                          <span className="product-badge">
                            {product.badge}
                          </span>

                        )}

                        {hasDiscount && (

                          <span className="discount-badge">
                            -{discountPercentage}%
                          </span>

                        )}

                        {isOutOfStock && (

                          <span className="stock-badge">
                            Out of Stock
                          </span>

                        )}

                        <Link to={`/products/${product.id}`}>

                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                          />

                        </Link>

                      </div>

                      {/* Product Information */}

                      <div className="product-info">

                        <span className="product-category">
                          {product.category}
                        </span>

                        <Link
                          to={`/products/${product.id}`}
                          className="product-name"
                        >
                          {product.name}
                        </Link>

                        {/* Rating */}

                        <div className="product-rating">

                          <FaStar />

                          <span>{product.rating ?? 0}</span>

                          <small>
                            ({product.reviews ?? 0} reviews)
                          </small>

                        </div>

                        {/* Stock Status */}

                        <div
                          className={`product-stock ${isOutOfStock ? 'out-of-stock' : ''
                            }`}
                        >
                          <span />

                          {isOutOfStock
                            ? 'Currently unavailable'
                            : 'In Stock'}

                        </div>

                        {/* Price */}

                        <div className="product-price">

                          <div className="product-price-values">

                            <strong>
                              {Number(product.price).toLocaleString('en-US')} EGP
                            </strong>

                            {hasDiscount && (

                              <del>
                                {Number(product.oldPrice).toLocaleString('en-US')} EGP
                              </del>

                            )}

                          </div>

                          {hasDiscount && (

                            <span className="save-label">
                              Save {discountPercentage}%
                            </span>

                          )}

                        </div>

                        {/* Add To Cart */}

                        <button
                          type="button"
                          className="add-to-cart-btn"
                          onClick={() => handleAddToCart(product)}
                          disabled={isOutOfStock}
                        >
                          <FaShoppingCart />

                          {isOutOfStock
                            ? 'Out of Stock'
                            : 'Add To Cart'}

                        </button>

                      </div>

                    </div>

                  )

                })}

              </div>

            ) : (

              <div className="no-products">

                <div className="no-products-icon">
                  <FaSearch />
                </div>

                <h3>No Products Found</h3>

                <p>
                  We couldn't find products matching your search.
                  Try another keyword or category.
                </p>

                <button
                  type="button"
                  onClick={handleClearFilters}
                >
                  Show All Products
                </button>

              </div>

            )}

            {/* Server-side pagination */}

            {!displayLoading && serverPage.totalPages > 1 && (

              <div className="products-pagination">

                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1}
                >
                  Previous
                </button>

                <span>
                  Page {page} of {serverPage.totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => setPage((current) => Math.min(serverPage.totalPages, current + 1))}
                  disabled={page >= serverPage.totalPages}
                >
                  Next
                </button>

              </div>

            )}

          </div>

        </div>

      </div>
    </section>
  )
}

export default Products
