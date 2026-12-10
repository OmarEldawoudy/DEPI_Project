import { Link } from 'react-router-dom'

import {
  FaArrowRight,
  FaTruck,
  FaShieldAlt,
  FaHeadset,
  FaBriefcaseMedical,
  FaStethoscope,
  FaFlask,
  FaHeartbeat,
  FaShoppingCart,
  FaStar,
  FaBoxOpen,
} from 'react-icons/fa'

import { useProducts } from '../../../context/ProductsContext'
import { useCategories } from '../../../context/CategoriesContext'
import { useCart } from '../../../context/CartContext'

import './Home.css'

const categoryIcons = [
  FaBriefcaseMedical,
  FaStethoscope,
  FaFlask,
  FaHeartbeat,
]

const categoryClasses = [
  'category-one',
  'category-two',
  'category-three',
  'category-four',
]

function Home() {
  const { products, loading, error } = useProducts()
  const { categories } = useCategories()
  const { addToCart } = useCart()

  // GET /api/Products already returns approved products only, and its rows do
  // not carry an isApproved field, so a strict filter here emptied the home
  // page. Only drop rows the API itself marked as not approved (8 Dec, night).
  const approvedProducts = products.filter(
    (product) => product.isApproved !== false
  )

  // Show the latest approved products first.
  const featuredProducts = [...approvedProducts].reverse().slice(0, 4)

  return (
    <div className="home-page">

      {/* Hero Section */}

      <section className="hero-section">
        <div className="container">

          <div className="row align-items-center">

            <div className="col-lg-6">

              <span className="hero-badge">
                YOUR HEALTH, OUR PRIORITY
              </span>

              <h1>
                Everything <span className="hero-word">You</span> Need
                <span> For Better Healthcare.</span>
              </h1>

              <p>
                Discover high-quality medical supplies and equipment
                designed to support healthcare professionals and
                everyday wellness.
              </p>

              <div className="hero-buttons">

                <Link to="/products" className="shop-btn">
                  Shop Now <FaArrowRight />
                </Link>

                <Link to="/categories" className="explore-btn">
                  Explore Categories
                </Link>

              </div>

              <div className="hero-stats">

                <div>
                  <h3>{approvedProducts.length}+</h3>
                  <span>Available Products</span>
                </div>

                <div>
                  <h3>{categories.length}+</h3>
                  <span>Product Categories</span>
                </div>

              </div>

            </div>

            <div className="col-lg-6">

              <div className="hero-visual">

                <div className="visual-circle"></div>

                <div className="medical-card">
                  <FaHeartbeat />

                  <h3>Healthcare</h3>
                  <p>Made Accessible</p>
                </div>

                <div className="floating-card">
                  <FaShieldAlt />
                  <span>Trusted Quality</span>
                </div>

                <div className="floating-plus">+</div>

              </div>

            </div>

          </div>

        </div>
      </section>

      {/* Categories Section */}

      <section className="categories-section">

        <div className="container">

          <div className="section-heading">

            <span>EXPLORE OUR STORE</span>

            <h2>Shop By Category</h2>

            <p>
              Find the right medical supplies for your needs.
            </p>

          </div>

          {categories.length > 0 ? (

            <div className="row g-4">

              {categories.slice(0, 4).map((category, index) => {

                const CategoryIcon =
                  categoryIcons[index % categoryIcons.length]

                const categoryClass =
                  categoryClasses[index % categoryClasses.length]

                return (
                  <div className="col-6 col-md-6 col-lg-3" key={category.id}>

                    <div className={`category-card ${categoryClass}`}>

                      <CategoryIcon />

                      <h4>{category.name}</h4>

                      <p>
                        {category.description ||
                          'Explore our available products in this category.'}
                      </p>

                      <Link
                        to={`/products?category=${encodeURIComponent(category.name)}`}
                      >
                        Explore <FaArrowRight />
                      </Link>

                    </div>

                  </div>
                )
              })}

            </div>

          ) : (

            <div className="home-empty-state">
              <FaBoxOpen />
              <p>No categories available yet.</p>
            </div>

          )}

          {categories.length > 4 && (
            <div className="section-action">
              <Link to="/categories">
                View All Categories <FaArrowRight />
              </Link>
            </div>
          )}

        </div>

      </section>

      {/* Featured Products */}

      <section className="featured-section">

        <div className="container">

          <div className="featured-heading">

            <div className="section-heading">
              <span>OUR PRODUCT COLLECTION</span>
              <h2>Featured Products</h2>
              <p>
                Explore some of the medical products available in our store.
              </p>
            </div>

            <Link to="/products" className="view-products-link">
              View All Products <FaArrowRight />
            </Link>

          </div>

          {loading ? (

            <div className="home-empty-state">
              <FaBoxOpen />
              <p>Loading products...</p>
            </div>

          ) : featuredProducts.length > 0 ? (

            <div className="row g-4">

              {featuredProducts.map((product) => {

                const isOutOfStock = (product.stock ?? 0) <= 0

                return (
                  <div className="col-6 col-md-6 col-lg-3" key={product.id}>

                    <div className="featured-product-card">

                      <Link
                        to={`/products/${product.id}`}
                        className="featured-product-image"
                      >

                        {product.badge && (
                          <span className="featured-product-badge">
                            {product.badge}
                          </span>
                        )}

                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                        />

                      </Link>

                      <div className="featured-product-info">

                        <span className="featured-product-category">
                          {product.category}
                        </span>

                        <Link
                          to={`/products/${product.id}`}
                          className="featured-product-name"
                        >
                          {product.name}
                        </Link>

                        <div className="featured-product-rating">
                          <FaStar />
                          <span>
                            {product.rating ?? 0} ({product.reviews ?? 0} reviews)
                          </span>
                        </div>

                        <div className="featured-product-bottom">

                          <div>
                            <strong>
                              {Number(product.price).toLocaleString('en-US')} EGP
                            </strong>

                            <small className={
                              isOutOfStock
                                ? 'stock-unavailable'
                                : 'stock-available'
                            }>
                              {isOutOfStock
                                ? 'Out of Stock'
                                : 'Available'}
                            </small>
                          </div>

                          <button
                            type="button"
                            className="featured-add-btn"
                            onClick={() => addToCart(product)}
                            disabled={isOutOfStock}
                            aria-label={`Add ${product.name} to cart`}
                          >
                            <FaShoppingCart />
                          </button>

                        </div>

                      </div>

                    </div>

                  </div>
                )
              })}

            </div>

          ) : (

            <div className="home-empty-state">
              <FaBoxOpen />
              <p>{error || 'No products available at the moment.'}</p>
            </div>

          )}

        </div>

      </section>

      {/* Features Section */}

      <section className="features-section">

        <div className="container">

          <div className="section-heading">

            <span>WHY MEDICAL STORE?</span>

            <h2>A Better Way To Shop Medical Supplies</h2>

            <p>
              We focus on making your medical shopping experience easier.
            </p>

          </div>

          <div className="row g-4">

            <div className="col-md-4">

              <div className="feature-card">
                <FaShieldAlt />

                <h4>Trusted Quality</h4>

                <p>
                  Carefully selected products with quality
                  you can depend on.
                </p>
              </div>

            </div>

            <div className="col-md-4">

              <div className="feature-card">
                <FaTruck />

                <h4>Convenient Delivery</h4>

                <p>
                  Convenient delivery options to get your supplies
                  when you need them.
                </p>
              </div>

            </div>

            <div className="col-md-4">

              <div className="feature-card">
                <FaHeadset />

                <h4>Customer Support</h4>

                <p>
                  We're here to help you find the right products
                  for your needs.
                </p>
              </div>

            </div>

          </div>

        </div>

      </section>

      {/* Final CTA */}

      <section className="home-cta-section">

        <div className="container">

          <div className="home-cta-content">

            <div>
              <span>YOUR HEALTHCARE PARTNER</span>

              <h2>
                Find Everything You Need
                In One Place.
              </h2>

              <p>
                Explore our collection of medical supplies and
                find the products that suit your needs.
              </p>
            </div>

            <Link to="/products" className="home-cta-btn">
              Start Shopping <FaArrowRight />
            </Link>

          </div>

        </div>

      </section>

    </div>
  )
}

export default Home
