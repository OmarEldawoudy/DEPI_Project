import {
  FaDollarSign,
  FaShoppingBag,
  FaBox,
  FaUsers,
} from 'react-icons/fa'

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import api from '../../../services/api'
import { useOrders } from '../../../context/OrdersContext'
import { useProducts } from '../../../context/ProductsContext'

import './Dashboard.css'

function Dashboard() {
  const { orders } = useOrders()
  const { products } = useProducts()

  const currentYear = new Date().getFullYear()

  // Real number of registered customers (role 2 = Customer)
  const [customerCount, setCustomerCount] = useState(0)

  useEffect(() => {
    api
      .get('/api/Users', { params: { role: 2 } })
      .then(({ data }) => setCustomerCount(data.length))
      .catch(() => setCustomerCount(0))
  }, [])

  const totalCustomers = customerCount

  // Calculate revenue from completed and delivered orders only
  const completedOrders = orders.filter(
    (order) =>
      order.status === 'Completed' ||
      order.status === 'Delivered'
  )

  const totalRevenue = completedOrders.reduce(
    (total, order) => total + Number(order.amount || 0),
    0
  )

  // Dashboard statistics
  const statistics = [
    {
      title: 'Total Revenue',
      value: `EGP ${totalRevenue.toLocaleString('en-US')}`,
      icon: <FaDollarSign />,
      color: 'green',
    },
    {
      title: 'Total Orders',
      value: orders.length.toLocaleString('en-US'),
      icon: <FaShoppingBag />,
      color: 'blue',
    },
    {
      title: 'Total Products',
      value: products.length.toLocaleString('en-US'),
      icon: <FaBox />,
      color: 'orange',
    },
    {
      title: 'Total Customers',
      value: totalCustomers.toLocaleString('en-US'),
      icon: <FaUsers />,
      color: 'purple',
    },
  ]

  // Calculate monthly sales for the current year
  const monthlySales = Array.from({ length: 12 }, (_, index) => ({
    month: new Date(currentYear, index, 1).toLocaleDateString(
      'en-US',
      {
        month: 'short',
      }
    ),
    value: 0,
  }))

  completedOrders.forEach((order) => {
    const orderDate = new Date(order.date)

    if (
      !Number.isNaN(orderDate.getTime()) &&
      orderDate.getFullYear() === currentYear
    ) {
      monthlySales[orderDate.getMonth()].value += Number(
        order.amount || 0
      )
    }
  })

  const maxMonthlySales = Math.max(
    ...monthlySales.map((item) => item.value),
    1
  )

  // Find products with low stock
  const lowStockProducts = products
    .filter((product) => Number(product.stock) <= 5)
    .sort((a, b) => Number(a.stock) - Number(b.stock))

  // Get latest orders
  const recentOrders = [...orders]
    .sort((a, b) => {
      const dateA = new Date(a.date).getTime()
      const dateB = new Date(b.date).getTime()

      return (
        (Number.isNaN(dateB) ? 0 : dateB) -
        (Number.isNaN(dateA) ? 0 : dateA)
      )
    })
    .slice(0, 5)

  // Format order date
  const formatDate = (date) => {
    if (!date) return 'N/A'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return date
    }

    return parsedDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <div className="dashboard-page">

      {/* Page Heading */}

      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">OVERVIEW</span>

          <h1>Dashboard</h1>

          <p>
            Welcome back! Here's what's happening with your store.
          </p>
        </div>

        <div className="dashboard-date">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </div>
      </div>

      {/* Statistics */}

      <div className="dashboard-stats">

        {statistics.map((stat) => (
          <div className="stat-card" key={stat.title}>

            <div className={`stat-icon ${stat.color}`}>
              {stat.icon}
            </div>

            <div className="stat-information">
              <span>{stat.title}</span>

              <h2>{stat.value}</h2>
            </div>

          </div>
        ))}

      </div>

      {/* Dashboard Main Grid */}

      <div className="dashboard-main-grid">

        {/* Sales Chart */}

        <section className="dashboard-panel sales-panel">

          <div className="panel-heading">
            <div>
              <h3>Sales Overview</h3>

              <p>
                Revenue from completed orders throughout the year
              </p>
            </div>

            <span className="chart-period">
              {currentYear}
            </span>
          </div>

          <div className="sales-chart">

            <div className="chart-y-axis">
              <span>100%</span>
              <span>80%</span>
              <span>60%</span>
              <span>40%</span>
              <span>20%</span>
              <span>0</span>
            </div>

            <div className="chart-content">

              <div className="chart-grid-lines">
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>

              <div className="chart-bars">

                {monthlySales.map((item) => (
                  <div
                    className="chart-bar-wrapper"
                    key={item.month}
                  >

                    <div
                      className="chart-bar"
                      style={{
                        height: `${(item.value / maxMonthlySales) * 100}%`,
                        minHeight: item.value > 0 ? '4px' : '0',
                      }}
                      title={`${item.month}: ${item.value.toLocaleString('en-US')} EGP`}
                    />

                    <span>{item.month}</span>

                  </div>
                ))}

              </div>

            </div>

          </div>

          {totalRevenue === 0 && (
            <p className="dashboard-chart-empty">
              No completed sales available yet.
            </p>
          )}

        </section>

        {/* Low Stock */}

        <section className="dashboard-panel low-stock-panel">

          <div className="panel-heading">
            <div>
              <h3>Low Stock Alert</h3>

              <p>Products that need restocking</p>
            </div>

            <span className="alert-count">
              {lowStockProducts.length}
            </span>
          </div>

          <div className="low-stock-list">

            {lowStockProducts.length > 0 ? (

              lowStockProducts.map((product) => (
                <div
                  className="low-stock-item"
                  key={product.id}
                >

                  <div className="stock-product-icon">
                    <FaBox />
                  </div>

                  <div className="stock-product-info">
                    <strong>{product.name}</strong>

                    <span>{product.category}</span>
                  </div>

                  <div className="stock-quantity">
                    <strong>{product.stock}</strong>

                    <span>Left</span>
                  </div>

                </div>
              ))

            ) : (

              <div className="dashboard-stock-empty">
                <FaBox />

                <p>No low stock products.</p>
              </div>

            )}

          </div>

          <Link
            to="/admin/products"
            className="stock-view-btn"
          >
            View All Products
          </Link>

        </section>

      </div>

      {/* Recent Orders */}

      <section className="dashboard-panel recent-orders-panel">

        <div className="panel-heading">
          <div>
            <h3>Recent Orders</h3>

            <p>Latest transactions from your customers</p>
          </div>

          <Link
            to="/admin/orders"
            className="view-all-orders"
          >
            View All Orders
          </Link>
        </div>

        <div className="orders-table-wrapper">

          <table className="orders-table">

            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {recentOrders.length > 0 ? (

                recentOrders.map((order) => (
                  <tr key={order.id}>

                    <td className="order-id">
                      {order.id}
                    </td>

                    <td>{order.customer}</td>

                    <td>{formatDate(order.date)}</td>

                    <td className="order-amount">
                      EGP {Number(order.amount || 0).toLocaleString('en-US')}
                    </td>

                    <td>
                      <span
                        className={`order-status ${order.status.toLowerCase()}`}
                      >
                        {order.status}
                      </span>
                    </td>

                  </tr>
                ))

              ) : (

                <tr>
                  <td
                    colSpan="5"
                    className="dashboard-orders-empty"
                  >
                    No orders available yet.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </section>

    </div>
  )
}

export default Dashboard