import { useState } from 'react'

import {
  FaSearch,
  FaEye,
  FaTimes,
  FaShoppingBag,
} from 'react-icons/fa'

import { useOrders } from '../../../context/OrdersContext'

import './AdminOrders.css'

function AdminOrders() {
  const { orders, updateOrderStatus } = useOrders()

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [selectedOrder, setSelectedOrder] = useState(null)

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      order.customer.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      filterStatus === 'All' || order.status === filterStatus

    return matchesSearch && matchesStatus
  })

  const handleStatusChange = (id, status) => {
    updateOrderStatus(id, status)

    setSelectedOrder((previous) =>
      previous ? { ...previous, status } : null
    )
  }

  return (
    <div className="admin-orders-page">

      <div className="admin-orders-heading">
        <div>
          <span>STORE MANAGEMENT</span>
          <h1>Orders</h1>
          <p>Review and manage customer orders.</p>
        </div>
      </div>

      <div className="orders-summary-cards">

        <div>
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>

        <div>
          <span>Pending</span>
          <strong>
            {orders.filter((order) => order.status === 'Pending').length}
          </strong>
        </div>

        <div>
          <span>Processing</span>
          <strong>
            {orders.filter((order) => order.status === 'Processing').length}
          </strong>
        </div>

        <div>
          <span>Completed</span>
          <strong>
            {orders.filter((order) =>
              ['Completed', 'Delivered'].includes(order.status)
            ).length}
          </strong>
        </div>

      </div>

      <div className="orders-management-toolbar">

        <div className="orders-search">
          <FaSearch />

          <input
            type="text"
            placeholder="Search by order ID or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Processing">Processing</option>
          <option value="Completed">Completed</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>

      </div>

      <div className="admin-orders-table-container">

        <div className="admin-orders-table-heading">
          <h3>All Orders</h3>
          <span>{filteredOrders.length} Orders</span>
        </div>

        <div className="admin-orders-table-scroll">

          <table className="admin-orders-table">

            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>

              {filteredOrders.map((order) => (
                <tr key={order.id}>

                  <td className="admin-order-id">#{order.id}</td>

                  <td>{order.customer}</td>

                  <td>{order.date}</td>

                  <td className="admin-order-amount">
                    {order.amount.toLocaleString('en-US')} EGP
                  </td>

                  <td>{order.payment}</td>

                  <td>
                    <span
                      className={`admin-order-status ${order.status.toLowerCase()}`}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="view-order-btn"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <FaEye /> View
                    </button>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

          {filteredOrders.length === 0 && (
            <div className="orders-empty">
              <FaShoppingBag />
              <h3>No Orders Found</h3>
            </div>
          )}

        </div>

      </div>

      {selectedOrder && (

        <div
          className="order-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >

          <div
            className="order-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="order-modal-heading">
              <div>
                <span>ORDER DETAILS</span>
                <h2>#{selectedOrder.id}</h2>
              </div>

              <button onClick={() => setSelectedOrder(null)}>
                <FaTimes />
              </button>
            </div>

            <div className="order-customer-details">

              <div>
                <span>Customer</span>
                <strong>{selectedOrder.customer}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{selectedOrder.email}</strong>
              </div>

              <div>
                <span>Order Date</span>
                <strong>{selectedOrder.date}</strong>
              </div>

              <div>
                <span>Payment Method</span>
                <strong>{selectedOrder.payment}</strong>
              </div>

            </div>

            <h3 className="order-items-title">
              Ordered Products
            </h3>

            <div className="order-items-list">

              {selectedOrder.items.map((item, index) => (
                <div className="order-item-row" key={index}>

                  <div>
                    <strong>{item.name}</strong>
                    <span>Quantity: {item.quantity}</span>
                  </div>

                  <strong>
                    {(item.price * item.quantity).toLocaleString('en-US')} EGP
                  </strong>

                </div>
              ))}

            </div>

            <div className="order-modal-total">
              <span>Order Total</span>

              <strong>
                {selectedOrder.amount.toLocaleString('en-US')} EGP
              </strong>
            </div>

            <label className="order-status-label">
              Update Order Status
            </label>

            <select
              value={selectedOrder.status}
              onChange={(e) =>
                handleStatusChange(selectedOrder.id, e.target.value)
              }
            >
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Completed">Completed</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>

          </div>

        </div>

      )}

    </div>
  )
}

export default AdminOrders