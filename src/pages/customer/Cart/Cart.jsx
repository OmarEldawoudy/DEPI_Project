import { Link } from 'react-router-dom'

import {
  FaShoppingCart,
  FaTrash,
  FaPlus,
  FaMinus,
  FaArrowLeft,
} from 'react-icons/fa'

import { useCart } from '../../../context/CartContext'
import { useProducts } from '../../../context/ProductsContext'

import './Cart.css'

function Cart() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    cartTotal,
    shippingCost,
    finalTotal,
    clearCart,
    isCartValid,
  } = useCart()

  const { products } = useProducts()

  if (cartItems.length === 0) {
    return (
      <section className="cart-page">
        <div className="cart-container">
          <div className="empty-cart">
            <FaShoppingCart />

            <h2>Your Cart Is Empty</h2>

            <p>
              Looks like you haven't added any products to your cart yet.
            </p>

            <Link to="/products">
              Browse Products
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="cart-page">
      <div className="cart-container">

        {/* Heading */}
        <div className="cart-heading">
          <span>YOUR SHOPPING BAG</span>

          <h1>Shopping Cart</h1>

          <p>
            You have {cartItems.length} different products in your cart.
          </p>
        </div>

        {/* Main Layout */}
        <div className="cart-layout">

          {/* Cart Items */}
          <div className="cart-items">

            <div className="cart-items-header">
              <h3>Cart Items</h3>

              <button onClick={clearCart}>
                <FaTrash /> Clear Cart
              </button>
            </div>

            {cartItems.map((item) => {
              const liveProduct = products.find(
                (product) => product.id === item.id
              )

              const availableStock = liveProduct?.stock ?? 0

              const isAvailable =
                liveProduct && liveProduct.isApproved

              const hasEnoughStock =
                isAvailable && item.quantity <= availableStock

              const currentPrice = liveProduct?.price ?? item.price
              const currentName = liveProduct?.name ?? item.name
              const currentImage = liveProduct?.image ?? item.image
              const currentCategory = liveProduct?.category ?? item.category

              return (
                <div className="cart-item" key={item.id}>

                  {/* Product Image */}
                  <div className="cart-item-image">
                    <img src={currentImage} alt={currentName} />
                  </div>

                  {/* Product Information */}
                  <div className="cart-item-info">
                    <span>{currentCategory}</span>

                    <h3>{currentName}</h3>

                    <strong>
                      {currentPrice.toLocaleString('en-US')} EGP
                    </strong>

                    {/* Stock Information */}
                    {!isAvailable ? (
                      <p
                        style={{
                          color: '#dc2626',
                          fontSize: '13px',
                          marginTop: '8px',
                        }}
                      >
                        This product is currently unavailable.
                      </p>
                    ) : availableStock === 0 ? (
                      <p
                        style={{
                          color: '#dc2626',
                          fontSize: '13px',
                          marginTop: '8px',
                        }}
                      >
                        Out of stock.
                      </p>
                    ) : !hasEnoughStock ? (
                      <p
                        style={{
                          color: '#dc2626',
                          fontSize: '13px',
                          marginTop: '8px',
                        }}
                      >
                        Only {availableStock} items available.
                        Please update your quantity.
                      </p>
                    ) : (
                      <p
                        style={{
                          color: '#159A91',
                          fontSize: '13px',
                          marginTop: '8px',
                        }}
                      >
                        {availableStock} items available
                      </p>
                    )}

                    {/* Quantity */}
                    <div className="cart-quantity">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity === 1}
                        aria-label="Decrease quantity"
                      >
                        <FaMinus />
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        disabled={
                          !isAvailable ||
                          item.quantity >= availableStock
                        }
                        aria-label="Increase quantity"
                      >
                        <FaPlus />
                      </button>
                    </div>
                  </div>

                  {/* Item Actions */}
                  <div className="cart-item-actions">
                    <strong>
                      {(currentPrice * item.quantity).toLocaleString('en-US')} EGP
                    </strong>

                    <button
                      className="remove-item"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${currentName}`}
                    >
                      <FaTrash />
                    </button>
                  </div>

                </div>
              )
            })}

            <Link to="/products" className="continue-shopping">
              <FaArrowLeft />
              Continue Shopping
            </Link>

          </div>

          {/* Order Summary */}
          <aside className="cart-summary">

            <h3>Order Summary</h3>

            <div className="summary-row">
              <span>Subtotal</span>

              <strong>
                {cartTotal.toLocaleString('en-US')} EGP
              </strong>
            </div>

            <div className="summary-row">
              <span>Shipping</span>

              <strong>
                {shippingCost === 0
                  ? 'Free'
                  : `${shippingCost.toLocaleString('en-US')} EGP`}
              </strong>
            </div>

            <div className="summary-divider" />

            <div className="summary-total">
              <span>Total</span>

              <strong>
                {finalTotal.toLocaleString('en-US')} EGP
              </strong>
            </div>

            {!isCartValid && (
              <p
                style={{
                  color: '#dc2626',
                  fontSize: '13px',
                  marginTop: '15px',
                  lineHeight: '1.6',
                }}
              >
                Some products are unavailable or have insufficient stock.
                Please update your cart before checkout.
              </p>
            )}

            {isCartValid ? (
              <Link to="/checkout" className="checkout-btn">
                Proceed To Checkout
              </Link>
            ) : (
              <button
                className="checkout-btn"
                disabled
                style={{
                  opacity: 0.5,
                  cursor: 'not-allowed',
                }}
              >
                Proceed To Checkout
              </button>
            )}

            <p className="secure-checkout">
              Secure checkout experience
            </p>

          </aside>

        </div>
      </div>
    </section>
  )
}

export default Cart