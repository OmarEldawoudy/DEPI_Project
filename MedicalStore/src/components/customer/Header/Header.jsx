import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  FaShoppingCart,
  FaUser,
  FaSearch,
  FaPhoneAlt,
  FaTruck,
  FaStethoscope,
  FaBriefcaseMedical,
} from 'react-icons/fa'

import { useCart } from '../../../context/CartContext'
import { useCategories } from '../../../context/CategoriesContext'
import { useAuth } from '../../../context/AuthContext'

import './Header.css'

function Header() {
  const { cartCount } = useCart()
  const { categories } = useCategories()
  const { user, isAdmin, isLoggedIn } = useAuth()

  // "Welcome / My Account" becomes "Welcome / Omar" once the user signs in.
  const firstName = user?.fullName?.trim().split(' ')[0] || ''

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
              Customer Support:{' '}
              <a href="tel:+201027581055" className="header-support-phone">
                01027581055
              </a>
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
                <span>{firstName || 'My Account'}</span>
              </div>
            </Link>

            {/* Wholesale: only for a signed-in customer, never for a visitor
                or an admin. Same markup and classes as My Account (8 Dec). */}
            {isLoggedIn && !isAdmin && (
              <Link to="/wholesale" className="header-account">
                <FaBriefcaseMedical />

                <div>
                  <small>Business</small>
                  <span>Wholesale</span>
                </div>
              </Link>
            )}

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
