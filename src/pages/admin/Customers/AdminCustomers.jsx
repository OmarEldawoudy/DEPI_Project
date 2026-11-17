import { useMemo, useState } from 'react'

import {
  FaSearch,
  FaUser,
  FaEye,
} from 'react-icons/fa'

import { useOrders } from '../../../context/OrdersContext'

import './AdminCustomers.css'

function AdminCustomers() {
  const { orders } = useOrders()

  const [search, setSearch] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState(null)

  // Format date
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

  // Build customers from existing orders
  const customers = useMemo(() => {
    const customersMap = new Map()

    orders.forEach((order) => {
      if (!order.email) return

      const email = order.email.trim().toLowerCase()

      if (!email) return

      if (!customersMap.has(email)) {
        customersMap.set(email, {
          id: email,
          name: order.customer || 'Unknown Customer',
          email,
          phone: order.phone || 'Not provided',
          orders: [],
        })
      }

      const customer = customersMap.get(email)

      // Get phone number if the current one is missing
      if (
        (!customer.phone || customer.phone === 'Not provided') &&
        order.phone
      ) {
        customer.phone = order.phone
      }

      customer.orders.push(order)
    })

    return Array.from(customersMap.values()).map((customer) => {
      // Sort customer orders by date
      const customerOrders = [...customer.orders].sort((a, b) => {
        const dateA = new Date(a.date).getTime()
        const dateB = new Date(b.date).getTime()

        return (
          (Number.isNaN(dateA) ? Infinity : dateA) -
          (Number.isNaN(dateB) ? Infinity : dateB)
        )
      })

      // Completed and delivered orders
      const paidOrders = customerOrders.filter(
        (order) =>
          order.status === 'Completed' ||
          order.status === 'Delivered'
      )

      // Calculate total spending
      const totalSpent = paidOrders.reduce(
        (total, order) => total + Number(order.amount || 0),
        0
      )

      return {
        ...customer,
        orders: customerOrders,
        joined: customerOrders[0]?.date || 'N/A',
        ordersCount: customerOrders.length,
        totalSpent,
      }
    })
  }, [orders])

  // Search customers
  const searchValue = search.toLowerCase().trim()

  const filteredCustomers = customers.filter((customer) => {
    return (
      customer.name.toLowerCase().includes(searchValue) ||
      customer.email.includes(searchValue) ||
      customer.phone.toLowerCase().includes(searchValue)
    )
  })

  // Summary statistics
  const totalCustomers = customers.length

  const totalCustomerOrders = orders.length

  const totalSpent = customers.reduce(
    (total, customer) => total + customer.totalSpent,
    0
  )

  const averageOrders =
    totalCustomers > 0
      ? (totalCustomerOrders / totalCustomers).toFixed(1)
      : '0'

  return (
    <div className="admin-customers-page">

      {/* Heading */}

      <div className="admin-customers-heading">
        <span>STORE MANAGEMENT</span>

        <h1>Customers</h1>

        <p>
          View customers who have placed orders in your store.
        </p>
      </div>

      {/* Summary */}

      <div className="customers-summary">

        <div>
          <span>Total Customers</span>
          <strong>{totalCustomers.toLocaleString('en-US')}</strong>
        </div>

        <div>
          <span>Total Orders</span>
          <strong>{totalCustomerOrders.toLocaleString('en-US')}</strong>
        </div>

        <div>
          <span>Completed Sales</span>

          <strong>
            {totalSpent.toLocaleString('en-US')} EGP
          </strong>
        </div>

        <div>
          <span>Average Orders</span>
          <strong>{averageOrders}</strong>
        </div>

      </div>

      {/* Search */}

      <div className="customers-toolbar">

        <div className="customers-search">
          <FaSearch />

          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              type="button"
              className="customers-clear-search"
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

      </div>

      {/* Customers Table */}

      <div className="customers-table-container">

        <div className="customers-table-heading">
          <h3>Customer List</h3>

          <span>
            {filteredCustomers.length}{' '}
            {filteredCustomers.length === 1 ? 'Customer' : 'Customers'}
          </span>
        </div>

        <div className="customers-table-scroll">

          <table className="customers-table">

            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>First Order</th>
                <th>Orders</th>
                <th>Total Spent</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredCustomers.map((customer) => (
                <tr key={customer.id}>

                  <td>
                    <div className="customer-table-info">

                      <div className="customer-table-avatar">
                        {customer.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <strong>{customer.name}</strong>

                        <span>{customer.email}</span>
                      </div>

                    </div>
                  </td>

                  <td>{customer.phone}</td>

                  <td>{formatDate(customer.joined)}</td>

                  <td>{customer.ordersCount}</td>

                  <td className="customer-spending">
                    {customer.totalSpent.toLocaleString('en-US')} EGP
                  </td>

                  <td>
                    <div className="customer-actions">

                      <button
                        type="button"
                        className="customer-view-btn"
                        onClick={() => setSelectedCustomer(customer)}
                        title="View Customer"
                        aria-label={`View ${customer.name}`}
                      >
                        <FaEye />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

          {filteredCustomers.length === 0 && (
            <div className="customers-empty">

              <FaUser />

              <h3>
                {customers.length === 0
                  ? 'No Customers Yet'
                  : 'No Customers Found'}
              </h3>

              <p>
                {customers.length === 0
                  ? 'Customers will appear here after placing their first orders.'
                  : 'Try searching with another name, email or phone number.'}
              </p>

            </div>
          )}

        </div>

      </div>

      {/* Customer Details Modal */}

      {selectedCustomer && (

        <div
          className="customer-modal-overlay"
          onClick={() => setSelectedCustomer(null)}
        >

          <div
            className="customer-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-modal-title"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="customer-modal-avatar">
              {selectedCustomer.name.charAt(0).toUpperCase()}
            </div>

            <h2 id="customer-modal-title">
              {selectedCustomer.name}
            </h2>

            <p>{selectedCustomer.email}</p>

            <div className="customer-details-list">

              <div>
                <span>Phone</span>
                <strong>{selectedCustomer.phone}</strong>
              </div>

              <div>
                <span>First Order</span>
                <strong>{formatDate(selectedCustomer.joined)}</strong>
              </div>

              <div>
                <span>Total Orders</span>
                <strong>{selectedCustomer.ordersCount}</strong>
              </div>

              <div>
                <span>Total Spent</span>

                <strong>
                  {selectedCustomer.totalSpent.toLocaleString('en-US')} EGP
                </strong>
              </div>

            </div>

            <button
              type="button"
              className="close-customer-modal"
              onClick={() => setSelectedCustomer(null)}
            >
              Close
            </button>

          </div>

        </div>

      )}

    </div>
  )
}

export default AdminCustomers