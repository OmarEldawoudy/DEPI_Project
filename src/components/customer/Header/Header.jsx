import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  FaShoppingCart,
  FaUser,
  FaSearch,
  FaPhoneAlt,
  FaTruck,
  FaStethoscope,
} from 'react-icons/fa'

import { useCart } from '../../../context/CartContext'
import { useCategories } from '../../../context/CategoriesContext'

import './Header.css'

function Header() {
  const { cartCount } = useCart()
  const { categories } = useCategories()

  const navigate = useNavigate()

  const [searchTerm, setSearchTerm] = useState('')

  const handleSearch = (e) => {
    e.preventDefault()

    const searchValue = searchTerm.trim()

    if (!searchValue) return

    navigate(`/products?search=${encodeURIComponent(searchValue)}`)
  }

  return (
    <header className="main-header">

      {/* Top Bar */}
      <div className="header-top">
        <div className="header-container">

          <div className="header-top-left">
            <span>
              <FaTruck />
              Free Shipping on Orders Over 2000 EGP
            </span>
          </div>

          <div className="header-top-right">
            <span>
              <FaPhoneAlt />
              Customer Support: 19000
            </span>
          </div>

        </div>
      </div>

      {/* Main Header */}
      <div className="header-main">
        <div className="header-container">

          {/* Logo */}
          <Link to="/" className="header-logo" aria-label="Medical Store Home">

            <div className="logo-icon">
              <FaStethoscope />
            </div>

            <div className="logo-text">
              <h2>
                Medical<span>Store</span>
              </h2>

              <small>Your Health, Our Priority</small>
            </div>

          </Link>

          {/* Search */}
          <form className="header-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search medical products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search medical products"
            />

            <button type="submit" aria-label="Search">
              <FaSearch />
            </button>
          </form>

          {/* Header Actions */}
          <div className="header-actions">

            <Link to="/account" className="header-account">
              <FaUser />

              <div>
                <small>Welcome</small>
                <span>My Account</span>
              </div>
            </Link>

            <Link to="/cart" className="header-cart">

              <div className="cart-icon-wrapper">
                <FaShoppingCart />

                {cartCount > 0 && (
                  <span className="cart-count">
                    {cartCount}
                  </span>
                )}
              </div>

              <div>
                <small>Shopping</small>
                <span>My Cart</span>
              </div>

            </Link>

          </div>

        </div>
      </div>

      {/* Navigation */}
      <nav className="header-navigation">
        <div className="header-container">

          <ul>
            <li>
              <Link to="/">Home</Link>
            </li>

            <li>
              <Link to="/products">All Products</Link>
            </li>

            <li>
              <Link to="/categories">Categories</Link>
            </li>

            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  to={`/products?category=${encodeURIComponent(category.name)}`}
                >
                  {category.name}
                </Link>
              </li>
            ))}

          </ul>

        </div>
      </nav>

    </header>
  )
}

export default Header