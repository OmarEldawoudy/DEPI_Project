import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import {
  FaStar,
  FaShoppingCart,
  FaMinus,
  FaPlus,
  FaArrowLeft,
  FaShieldAlt,
  FaTruck,
  FaCheckCircle,
} from 'react-icons/fa'

import { toast } from 'react-toastify'

import { useCart } from '../../../context/CartContext'
import { useProducts } from '../../../context/ProductsContext'

import ProductReviews from '../../../components/customer/ProductReviews/ProductReviews'

import './ProductDetails.css'

function ProductDetails() {
  const { id } = useParams()

  const { addToCart } = useCart()
  const { products, loading } = useProducts()

  const [quantity, setQuantity] = useState(1)

  // Find approved product
  const product = products.find(
    (item) =>
      String(item.id) === id &&
      item.isApproved
  )

  const stock = product?.stock ?? 0

  // Keep quantity within available stock
  useEffect(() => {
    if (stock > 0 && quantity > stock) {
      setQuantity(stock)
    }

    if (stock <= 0) {
      setQuantity(1)
    }
  }, [stock, quantity])

  // The list may still be loading (a visitor who opened this link directly),
  // so do not call it missing until it has arrived (8 Dec).
  if (!product && loading) {
    return (
      <div className="product-not-found">

        <h2>Loading Product</h2>

        <p>
          Getting the product details...
        </p>

      </div>
    )
  }

  // Product Not Found
  if (!product) {
    return (
      <div className="product-not-found">

        <h2>Product Not Found</h2>

        <p>
          Sorry, we couldn't find this product.
        </p>

        <Link to="/products">
          Back to Products
        </Link>

      </div>
    )
  }

  const price = Number(product.price) || 0
  const oldPrice = Number(product.oldPrice) || 0

  // Calculate Discount
  const hasDiscount = oldPrice > price && oldPrice > 0

  const discount = hasDiscount
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : 0

  // Increase Quantity
  const increaseQuantity = () => {
    if (quantity < stock) {
      setQuantity((previous) => previous + 1)
    } else {
      toast.warning('You cannot exceed the available stock.')
    }
  }

  // Decrease Quantity
  const decreaseQuantity = () => {
    setQuantity((previous) => Math.max(1, previous - 1))
  }

  // Add To Cart
  const handleAddToCart = () => {
    if (stock <= 0) {
      toast.error('This product is currently out of stock.')
      return
    }

    if (quantity > stock) {
      toast.error('Requested quantity is not available.')
      return
    }

    addToCart(product, quantity)
  }

  return (
    <section className="product-details-page">

      <div className="product-details-container">

        {/* Breadcrumb */}

        <div className="product-breadcrumb">

          <Link to="/">Home</Link>

          <span>/</span>

          <Link to="/products">Products</Link>

          <span>/</span>

          <span>{product.name}</span>

        </div>

        {/* Product Overview */}

        <div className="product-details-wrapper">

          {/* Product Image */}

          <div className="product-details-image">

            {product.badge && (

              <span className="details-badge">
                {product.badge}
              </span>

            )}

            {hasDiscount && (

              <span className="details-discount">
                -{discount}%
              </span>

            )}

            <img
              src={product.image}
              alt={product.name}
            />

          </div>

          {/* Product Information */}

          <div className="product-details-info">

            <span className="details-category">
              {product.category}
            </span>

            <h1>{product.name}</h1>

            {/* Rating */}

            <div className="details-rating">

              <FaStar />

              <strong>{product.rating ?? 0}</strong>

              <span>
                ({product.reviews ?? 0} reviews)
              </span>

            </div>

            {/* Price */}

            <div className="details-price">

              <strong>
                {price.toLocaleString('en-US')} EGP
              </strong>

              {hasDiscount && (

                <del>
                  {oldPrice.toLocaleString('en-US')} EGP
                </del>

              )}

            </div>

            {/* Description */}

            <div className="details-description-section">

              <h3>Product Description</h3>

              <p>
                {product.description || 'No description available.'}
              </p>

            </div>

            {/* Stock Information */}

            <div
              className={`details-stock ${stock <= 0 ? 'out-of-stock' : ''
                }`}
            >

              {stock > 0 ? (

                <span>
                  {stock} units available
                </span>

              ) : (

                <span>
                  Out of Stock
                </span>

              )}

            </div>

            {/* Quantity */}

            <div className="quantity-section">

              <span>Quantity:</span>

              <div className="quantity-control">

                <button
                  type="button"
                  onClick={decreaseQuantity}
                  disabled={quantity === 1 || stock <= 0}
                  aria-label="Decrease quantity"
                >
                  <FaMinus />
                </button>

                <span>{quantity}</span>

                <button
                  type="button"
                  onClick={increaseQuantity}
                  disabled={quantity >= stock || stock <= 0}
                  aria-label="Increase quantity"
                >
                  <FaPlus />
                </button>

              </div>

            </div>

            {/* Add To Cart */}

            <button
              type="button"
              className="details-add-cart"
              onClick={handleAddToCart}
              disabled={stock <= 0}
            >

              <FaShoppingCart />

              {stock > 0 ? 'Add To Cart' : 'Out of Stock'}

            </button>

            {/* Benefits */}

            <div className="product-benefits">

              <div>
                <FaTruck />
                <span>Delivery Information</span>
              </div>

              <div>
                <FaShieldAlt />
                <span>Quality Assurance</span>
              </div>

              <div>
                <FaCheckCircle />
                <span>Carefully Selected Products</span>
              </div>

            </div>

            {/* Back Link */}

            <Link to="/products" className="back-to-products">

              <FaArrowLeft />

              Continue Shopping

            </Link>

          </div>

        </div>

        {/* Product Specifications */}

        {product.specifications?.length > 0 && (

          <div className="product-specifications">

            <div className="specifications-heading">

              <span>PRODUCT INFORMATION</span>

              <h2>Specifications</h2>

            </div>

            <div className="specifications-list">

              {product.specifications.map((specification, index) => (

                <div
                  className="specification-row"
                  key={index}
                >

                  <span>{specification.label}</span>

                  <strong>{specification.value}</strong>

                </div>

              ))}

            </div>

          </div>

        )}

      </div>

      <div className="container">
        <ProductReviews productId={product.id} />
      </div>

    </section>
  )
}

export default ProductDetails