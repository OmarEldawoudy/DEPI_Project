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
  const { orders, updateOrderStatus, cancelOrder, returnItems } = useOrders()

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [selectedId, setSelectedId] = useState(null)

  // Always read the latest copy, so the modal updates after cancel / return.
  const selectedOrder = orders.find((order) => order.id === selectedId) || null

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      order.customer.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      filterStatus === 'All' || order.status === filterStatus

    return matchesSearch && matchesStatus
  })

  const handleCancel = async (order) => {
    if (!window.confirm(`Cancel order #${order.id}? Stock will be restored.`)) return
    await cancelOrder(order.id)
  }

  const handleStatusChange = (order, status) => {
    if (status === 'Cancelled') {
      handleCancel(order)
      return
    }
    updateOrderStatus(order.id, status)
  }

  const handleReturn = async (order, item, batch) => {
    const good = window.prompt(
      `${item.name} (batch ${batch.batchNumber}, sold ${batch.quantity}).\nGood quantity returned to stock:`,
      '0'
    )
    if (good === null) return

    const damaged = window.prompt('Damaged quantity (not added back to stock):', '0')
    if (damaged === null) return

    const goodQty = parseInt(good, 10) || 0
    const damagedQty = parseInt(damaged, 10) || 0

    if (goodQty < 0 || damagedQty < 0 || goodQty + damagedQty <= 0) {
      window.alert('Enter at least one returned item.')
      return
    }

    await returnItems(batch.id, goodQty, damagedQty)
  }

  const canCancel = (order) =>
    ['Pending', 'Processing'].includes(order.status)

  const canReturn = (order) =>
    ['Completed', 'Delivered'].includes(order.status)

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
                      onClick={() => setSelectedId(order.id)}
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
          onClick={() => setSelectedId(null)}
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

              <button onClick={() => setSelectedId(null)}>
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

            {canReturn(selectedOrder) && (
              <>
                <h3 className="order-items-title">
                  Return Items
                </h3>

                <div className="order-items-list">

                  {selectedOrder.items.map((item, index) =>
                    item.batches.map((batch) => (
                      <div className="order-item-row" key={`${index}-${batch.id}`}>

                        <div>
                          <strong>{item.name}</strong>
                          <span>
                            Batch {batch.batchNumber} - Sold: {batch.quantity}
                          </span>
                        </div>

                        <button
                          className="view-order-btn"
                          onClick={() => handleReturn(selectedOrder, item, batch)}
                        >
                          Return
                        </button>

                      </div>
                    ))
                  )}

                </div>
              </>
            )}

            {canCancel(selectedOrder) && (
              <button
                className="view-order-btn"
                style={{ marginBottom: '16px' }}
                onClick={() => handleCancel(selectedOrder)}
              >
                <FaTimes /> Cancel Order
              </button>
            )}

            <label className="order-status-label">
              Update Order Status
            </label>

            <select
              value={selectedOrder.status}
              onChange={(e) =>
                handleStatusChange(selectedOrder, e.target.value)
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