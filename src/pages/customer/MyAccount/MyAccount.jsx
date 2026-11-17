import { Link } from 'react-router-dom'

import {
  FaUser,
  FaBox,
  FaMapMarkerAlt,
  FaHeart,
  FaCog,
  FaSignOutAlt,
  FaShoppingBag,
  FaTruck,
  FaCheckCircle,
  FaClock,
  FaEnvelope,
  FaPhone,
  FaEdit,
  FaArrowRight,
  FaTimesCircle,
} from 'react-icons/fa'

import { toast } from 'react-toastify'

import { useOrders } from '../../../context/OrdersContext'

import './MyAccount.css'

// Temporary demo user
const user = {
  name: 'Ahmed Mohamed',
  email: 'ahmed@example.com',
  phone: '+20 100 123 4567',
  memberSince: 'November 2026',
}

function MyAccount() {
  const { orders } = useOrders()

  // Get current user's orders
  const userOrders = orders.filter(
    (order) =>
      order.email?.toLowerCase() === user.email.toLowerCase()
  )

  // Calculate order statistics
  const totalOrders = userOrders.length

  const completedOrders = userOrders.filter(
    (order) =>
      order.status === 'Completed' ||
      order.status === 'Delivered'
  ).length

  const pendingOrders = userOrders.filter(
    (order) => order.status === 'Pending'
  ).length

  // Get status icon
  const getStatusIcon = (status) => {
    switch (status) {
      case 'Delivered':
      case 'Completed':
        return <FaCheckCircle />

      case 'Processing':
        return <FaTruck />

      case 'Cancelled':
        return <FaTimesCircle />

      default:
        return <FaClock />
    }
  }

  // Format order date
  const formatDate = (date) => {
    if (!date) return 'N/A'

    return date
  }

  // Handle edit profile
  const handleEditProfile = () => {
    toast.info(
      'Profile editing will be connected to the backend later.'
    )
  }

  return (
    <section className="account-page">
      <div className="account-container">

        {/* Welcome Header */}
        <div className="account-welcome">
          <div>
            <span>YOUR PERSONAL SPACE</span>

            <h1>My Account</h1>

            <p>Welcome back, {user.name}!</p>
          </div>

          <div className="account-member">
            <FaUser />

            <div>
              <span>Member Since</span>
              <strong>{user.memberSince}</strong>
            </div>
          </div>
        </div>

        <div className="account-layout">

          {/* Sidebar */}
          <aside className="account-sidebar">

            <div className="account-user">
              <div className="account-avatar">
                {user.name.charAt(0)}
              </div>

              <h3>{user.name}</h3>

              <span>Customer Account</span>
            </div>

            <nav className="account-navigation">

              <Link to="/account" className="active">
                <FaUser />
                My Overview
              </Link>

              <a href="#orders">
                <FaBox />
                My Orders
              </a>

              <a href="#addresses">
                <FaMapMarkerAlt />
                Addresses
              </a>

              <a href="#profile">
                <FaCog />
                Account Settings
              </a>

              <Link to="/products">
                <FaHeart />
                Continue Shopping
              </Link>

              <Link to="/login" className="account-logout">
                <FaSignOutAlt />
                Sign In Page
              </Link>

            </nav>

          </aside>

          {/* Main Content */}
          <div className="account-main">

            {/* Statistics */}
            <div className="account-stats">

              <div className="account-stat-card">
                <div className="stat-icon orders-icon">
                  <FaShoppingBag />
                </div>

                <div>
                  <span>Total Orders</span>
                  <strong>{totalOrders}</strong>
                </div>
              </div>

              <div className="account-stat-card">
                <div className="stat-icon delivered-icon">
                  <FaCheckCircle />
                </div>

                <div>
                  <span>Completed</span>
                  <strong>{completedOrders}</strong>
                </div>
              </div>

              <div className="account-stat-card">
                <div className="stat-icon pending-icon">
                  <FaClock />
                </div>

                <div>
                  <span>Pending</span>
                  <strong>{pendingOrders}</strong>
                </div>
              </div>

            </div>

            {/* Recent Orders */}
            <div className="account-section" id="orders">

              <div className="account-section-header">
                <div>
                  <span>ORDER ACTIVITY</span>
                  <h2>Recent Orders</h2>
                </div>

                <Link to="/products">
                  Shop More <FaArrowRight />
                </Link>
              </div>

              <div className="account-orders-table">

                <div className="orders-table-heading">
                  <span>Order ID</span>
                  <span>Date</span>
                  <span>Items</span>
                  <span>Total</span>
                  <span>Status</span>
                </div>

                {userOrders.length > 0 ? (

                  userOrders.map((order) => {

                    const itemsCount = order.items.reduce(
                      (total, item) => total + Number(item.quantity || 0),
                      0
                    )

                    return (
                      <div
                        className="orders-table-row"
                        key={order.id}
                      >

                        <strong>{order.id}</strong>

                        <span>
                          {formatDate(order.date)}
                        </span>

                        <span>
                          {itemsCount} Products
                        </span>

                        <strong>
                          {Number(order.amount || 0).toLocaleString('en-US')} EGP
                        </strong>

                        <span
                          className={`order-status ${order.status.toLowerCase()}`}
                        >
                          {getStatusIcon(order.status)}
                          {order.status}
                        </span>

                      </div>
                    )
                  })

                ) : (

                  <div className="account-empty-orders">
                    <FaShoppingBag />

                    <h3>No Orders Yet</h3>

                    <p>
                      You haven't placed any orders yet.
                      Start shopping and your orders will appear here.
                    </p>

                    <Link to="/products">
                      Explore Products <FaArrowRight />
                    </Link>
                  </div>

                )}

              </div>

            </div>

            {/* Profile Information */}
            <div className="account-section" id="profile">

              <div className="account-section-header">
                <div>
                  <span>PERSONAL INFORMATION</span>
                  <h2>Profile Details</h2>
                </div>

                <button
                  type="button"
                  className="account-edit-btn"
                  onClick={handleEditProfile}
                >
                  <FaEdit />
                  Edit Profile
                </button>
              </div>

              <div className="account-profile-grid">

                <div className="account-info-item">
                  <div className="account-info-icon">
                    <FaUser />
                  </div>

                  <div>
                    <span>Full Name</span>
                    <strong>{user.name}</strong>
                  </div>
                </div>

                <div className="account-info-item">
                  <div className="account-info-icon">
                    <FaEnvelope />
                  </div>

                  <div>
                    <span>Email Address</span>
                    <strong>{user.email}</strong>
                  </div>
                </div>

                <div className="account-info-item">
                  <div className="account-info-icon">
                    <FaPhone />
                  </div>

                  <div>
                    <span>Phone Number</span>
                    <strong>{user.phone}</strong>
                  </div>
                </div>

              </div>

            </div>

            {/* Address */}
            <div className="account-section" id="addresses">

              <div className="account-section-header">
                <div>
                  <span>DELIVERY INFORMATION</span>
                  <h2>Saved Addresses</h2>
                </div>
              </div>

              <div className="account-address-card">

                <div className="address-card-icon">
                  <FaMapMarkerAlt />
                </div>

                <div className="address-card-info">
                  <strong>Home Address</strong>

                  <p>
                    No saved address yet. Add your address during checkout.
                  </p>
                </div>

              </div>

            </div>

          </div>
        </div>
      </div>
    </section>
  )
}

export default MyAccount