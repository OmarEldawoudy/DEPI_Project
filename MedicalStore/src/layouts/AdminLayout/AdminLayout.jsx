import { useState } from 'react'
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom'

import {
  FaHeartbeat,
  FaThLarge,
  FaBox,
  FaList,
  FaShoppingBag,
  FaUsers,
  FaStore,
  FaWarehouse,
  FaTruck,
  FaHandshake,
  FaSignOutAlt,
  FaBars,
  FaTimes,
} from 'react-icons/fa'

import { useAuth } from '../../context/AuthContext'

import './AdminLayout.css'

function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const adminName = user?.fullName?.trim() || 'Admin User'
  const adminInitial = adminName.charAt(0).toUpperCase()

  // Sign out for real, not just a link to the login page.
  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const closeSidebar = () => {
    setIsSidebarOpen(false)
  }

  return (
    <div className="admin-layout">

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <button
          className="admin-sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close sidebar"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`admin-sidebar ${isSidebarOpen ? 'sidebar-open' : ''}`}
      >

        <Link
          to="/admin"
          className="admin-logo"
          onClick={closeSidebar}
        >
          <div className="admin-logo-icon">
            <FaHeartbeat />
          </div>

          <div>
            <h2>Medical Store</h2>
            <span>ADMIN PANEL</span>
          </div>

          <button
            type="button"
            className="admin-sidebar-close"
            onClick={(e) => {
              e.preventDefault()
              closeSidebar()
            }}
            aria-label="Close menu"
          >
            <FaTimes />
          </button>
        </Link>

        <div className="admin-menu-label">
          MAIN MENU
        </div>

        <nav className="admin-navigation">

          <NavLink
            to="/admin"
            end
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <FaThLarge />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/admin/products"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <FaBox />
            <span>Products</span>
          </NavLink>

          <NavLink
            to="/admin/categories"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <FaList />
            <span>Categories</span>
          </NavLink>

          <NavLink
            to="/admin/orders"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <FaShoppingBag />
            <span>Orders</span>
          </NavLink>

          <NavLink
            to="/admin/customers"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <FaUsers />
            <span>Customers</span>
          </NavLink>

          <NavLink
            to="/admin/inventory"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <FaWarehouse />
            <span>Inventory</span>
          </NavLink>

          <NavLink
            to="/admin/suppliers"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <FaTruck />
            <span>Suppliers</span>
          </NavLink>

          <NavLink
            to="/admin/wholesale"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <FaHandshake />
            <span>Wholesale</span>
          </NavLink>

        </nav>

        <div className="admin-sidebar-bottom">

          <Link
            to="/"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <FaStore />
            <span>View Store</span>
          </Link>

          <Link
            to="/login"
            className="admin-nav-link admin-logout"
            onClick={() => {
              closeSidebar()
              handleLogout()
            }}
          >
            <FaSignOutAlt />
            <span>Sign Out</span>
          </Link>

        </div>

      </aside>

      {/* Main Area */}
      <div className="admin-main">

        <header className="admin-topbar">

          <div className="admin-topbar-left">

            <button
              type="button"
              className="admin-menu-toggle"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <FaBars />
            </button>

            <div>
              <span>Medical Store</span>
              <strong>Administration</strong>
            </div>

          </div>

          <div className="admin-topbar-right">

            <div className="admin-user-avatar">
              {adminInitial}
            </div>

            <div className="admin-user-info">
              <strong>{adminName}</strong>
              <span>Administrator</span>
            </div>

          </div>

        </header>

        <main className="admin-content">
          <Outlet />
        </main>

      </div>

    </div>
  )
}

export default AdminLayout
