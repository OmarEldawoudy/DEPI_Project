import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  FaArrowLeft,
  FaMapMarkerAlt,
  FaUser,
  FaPhone,
  FaEnvelope,
  FaCreditCard,
  FaMoneyBillWave,
  FaShieldAlt,
} from 'react-icons/fa'

import { toast } from 'react-toastify'

import { useCart } from '../../../context/CartContext'
import { useProducts } from '../../../context/ProductsContext'
import { useOrders } from '../../../context/OrdersContext'

import './Checkout.css'

function Checkout() {
  const {
    cartItems,
    cartTotal,
    shippingCost,
    finalTotal,
    clearCart,
    isCartValid,
  } = useCart()

  const { products } = useProducts()
  const { addOrder } = useOrders()

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    address: '',
    notes: '',
    paymentMethod: 'cash',
  })

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Check product availability before placing the order
  const validateCartStock = () => {
    const unavailableItems = []

    cartItems.forEach((item) => {
      const liveProduct = products.find(
        (product) => product.id === item.id
      )

      if (!liveProduct || !liveProduct.isApproved) {
        unavailableItems.push(`${item.name} is no longer available.`)
        return
      }

      const availableStock = liveProduct.stock ?? 0

      if (availableStock < item.quantity) {
        unavailableItems.push(
          `${liveProduct.name}: only ${availableStock} items are available.`
        )
      }
    })

    return unavailableItems
  }

  const resetForm = () => {
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      city: '',
      address: '',
      notes: '',
      paymentMethod: 'cash',
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (cartItems.length === 0) {
      toast.error('Your cart is empty.')
      return
    }

    // Validate product availability and stock
    const stockErrors = validateCartStock()

    if (!isCartValid || stockErrors.length > 0) {
      toast.error('Some products are unavailable. Please review your cart.')

      stockErrors.forEach((error) => {
        toast.warning(error)
      })

      return
    }

    // Online payment is not available yet
    if (formData.paymentMethod === 'card') {
      toast.info(
        'Online payment is not available yet. Please select Cash on Delivery.'
      )
      return
    }

    try {
      // Create an order snapshot using the latest product information
      const orderItems = cartItems.map((item) => {
        const liveProduct = products.find(
          (product) => product.id === item.id
        )

        return {
          id: liveProduct.id,
          name: liveProduct.name,
          image: liveProduct.image,
          category: liveProduct.category,
          quantity: item.quantity,
          price: liveProduct.price,
        }
      })

      // Save the new order
      const newOrder = addOrder({
        customer: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),

        city: formData.city.trim(),
        address: formData.address.trim(),
        notes: formData.notes.trim(),

        payment: 'Cash',

        items: orderItems,

        subtotal: cartTotal,
        shippingCost,
        amount: finalTotal,
      })

      // Clear cart only after creating the order
      clearCart()
      resetForm()

      toast.success(
        `Order #${newOrder.id} placed successfully!`
      )
    } catch (error) {
      console.error('Error creating order:', error)
      toast.error('Something went wrong while placing your order.')
    }
  }

  if (cartItems.length === 0) {
    return (
      <section className="checkout-empty">
        <h2>Your Cart Is Empty</h2>
        <p>Add some products before proceeding to checkout.</p>
        <Link to="/products">Browse Products</Link>
      </section>
    )
  }

  return (
    <section className="checkout-page">
      <div className="checkout-container">

        <div className="checkout-heading">
          <div>
            <span>COMPLETE YOUR PURCHASE</span>
            <h1>Checkout</h1>
            <p>Just a few more details before completing your order.</p>
          </div>

          <Link to="/cart" className="checkout-back">
            <FaArrowLeft />
            Back to Cart
          </Link>
        </div>

        {!isCartValid && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              padding: '15px 20px',
              borderRadius: '10px',
              marginBottom: '25px',
            }}
          >
            Some products in your cart are unavailable or have insufficient
            stock. Please return to your cart and update the quantities.

            <div style={{ marginTop: '10px' }}>
              <Link
                to="/cart"
                style={{
                  color: '#b91c1c',
                  fontWeight: '700',
                  textDecoration: 'underline',
                }}
              >
                Review Your Cart
              </Link>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="checkout-layout">

          {/* Customer Information */}
          <div className="checkout-form-section">

            <div className="checkout-card">
              <div className="checkout-section-title">
                <div className="checkout-icon">
                  <FaUser />
                </div>

                <div>
                  <h2>Contact Information</h2>
                  <p>Enter your personal details.</p>
                </div>
              </div>

              <div className="checkout-fields">

                <div className="checkout-field">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    id="fullName"
                    type="text"
                    name="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    minLength="3"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="email">Email Address</label>

                  <div className="checkout-input-icon">
                    <FaEnvelope />
                    <input
                      id="email"
                      type="email"
                      name="email"
                      placeholder="example@email.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="checkout-field">
                  <label htmlFor="phone">Phone Number</label>

                  <div className="checkout-input-icon">
                    <FaPhone />
                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      placeholder="Enter your phone number"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      pattern="[+]?[0-9\s-]{10,15}"
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* Shipping Information */}
            <div className="checkout-card">
              <div className="checkout-section-title">
                <div className="checkout-icon">
                  <FaMapMarkerAlt />
                </div>

                <div>
                  <h2>Shipping Address</h2>
                  <p>Where should we deliver your order?</p>
                </div>
              </div>

              <div className="checkout-fields">

                <div className="checkout-field">
                  <label htmlFor="city">City</label>
                  <input
                    id="city"
                    type="text"
                    name="city"
                    placeholder="Enter your city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="address">Full Address</label>
                  <textarea
                    id="address"
                    name="address"
                    placeholder="Street name, building number, apartment..."
                    value={formData.address}
                    onChange={handleChange}
                    rows="3"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="notes">Additional Notes (Optional)</label>
                  <textarea
                    id="notes"
                    name="notes"
                    placeholder="Any special delivery instructions?"
                    value={formData.notes}
                    onChange={handleChange}
                    rows="2"
                  />
                </div>

              </div>
            </div>

            {/* Payment Method */}
            <div className="checkout-card">
              <div className="checkout-section-title">
                <div className="checkout-icon">
                  <FaCreditCard />
                </div>

                <div>
                  <h2>Payment Method</h2>
                  <p>Choose how you want to pay.</p>
                </div>
              </div>

              <div className="payment-options">

                <label
                  className={`payment-option ${
                    formData.paymentMethod === 'cash' ? 'selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    checked={formData.paymentMethod === 'cash'}
                    onChange={handleChange}
                  />

                  <FaMoneyBillWave />

                  <div>
                    <strong>Cash on Delivery</strong>
                    <span>Pay when your order arrives.</span>
                  </div>
                </label>

                <label
                  className={`payment-option ${
                    formData.paymentMethod === 'card' ? 'selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={formData.paymentMethod === 'card'}
                    onChange={handleChange}
                  />

                  <FaCreditCard />

                  <div>
                    <strong>Online Payment</strong>
                    <span>Payment gateway integration coming later.</span>
                  </div>
                </label>

              </div>
            </div>

          </div>

          {/* Order Summary */}
          <aside className="checkout-summary">

            <h2>Order Summary</h2>

            <div className="checkout-summary-items">
              {cartItems.map((item) => {
                const liveProduct = products.find(
                  (product) => product.id === item.id
                )

                const currentPrice = liveProduct?.price ?? item.price
                const currentName = liveProduct?.name ?? item.name
                const currentImage = liveProduct?.image ?? item.image

                return (
                  <div className="checkout-summary-item" key={item.id}>
                    <img src={currentImage} alt={currentName} />

                    <div className="checkout-summary-product">
                      <h4>{currentName}</h4>
                      <span>Quantity: {item.quantity}</span>

                      <strong>
                        {(currentPrice * item.quantity).toLocaleString('en-US')} EGP
                      </strong>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-total-row">
              <span>Subtotal</span>
              <strong>{cartTotal.toLocaleString('en-US')} EGP</strong>
            </div>

            <div className="checkout-total-row">
              <span>Shipping</span>

              <strong>
                {shippingCost === 0
                  ? 'Free'
                  : `${shippingCost.toLocaleString('en-US')} EGP`}
              </strong>
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-final-total">
              <span>Total</span>
              <strong>{finalTotal.toLocaleString('en-US')} EGP</strong>
            </div>

            <button
              type="submit"
              className="place-order-btn"
              disabled={!isCartValid}
              style={{
                opacity: isCartValid ? 1 : 0.5,
                cursor: isCartValid ? 'pointer' : 'not-allowed',
              }}
            >
              Place Order
            </button>

            <div className="checkout-security">
              <FaShieldAlt />
              <span>Your information is kept secure.</span>
            </div>

            <p className="checkout-demo-note">
              Demo checkout: orders are saved locally. Online payment is not
              available yet.
            </p>

          </aside>

        </form>
      </div>
    </section>
  )
}

export default Checkout