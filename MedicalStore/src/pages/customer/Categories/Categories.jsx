import { Link } from 'react-router-dom'

import {
  FaHeartbeat,
  FaBriefcaseMedical,
  FaFirstAid,
  FaHandHoldingMedical,
  FaArrowRight,
  FaList,
} from 'react-icons/fa'

import { useCategories } from '../../../context/CategoriesContext'
import { useProducts } from '../../../context/ProductsContext'

import './Categories.css'

const categoryDetails = {
  'Medical Devices': {
    icon: <FaHeartbeat />,
    description: 'Reliable medical devices for monitoring and maintaining your health.',
    color: 'devices',
  },

  'Medical Equipment': {
    icon: <FaBriefcaseMedical />,
    description: 'Professional medical equipment for clinics and healthcare facilities.',
    color: 'equipment',
  },

  'First Aid': {
    icon: <FaFirstAid />,
    description: 'Essential first aid supplies for everyday emergencies.',
    color: 'first-aid',
  },

  'Personal Care': {
    icon: <FaHandHoldingMedical />,
    description: 'Everyday healthcare and personal protection essentials.',
    color: 'personal-care',
  },
}

function Categories() {
  const { categories } = useCategories()
  const { products } = useProducts()

  const availableCategories = categories

  return (
    <section className="categories-page">
      <div className="categories-container">

        <div className="categories-hero">
          <div>
            <span className="categories-eyebrow">
              EXPLORE OUR COLLECTION
            </span>

            <h1>
              Find What You <span>Need</span>
            </h1>

            <p>
              Explore our carefully selected medical supplies
              and healthcare essentials.
            </p>
          </div>

          <div className="categories-hero-icon">
            <FaHeartbeat />
          </div>
        </div>

        <div className="categories-heading">
          <div>
            <span>OUR DEPARTMENTS</span>
            <h2>Shop By Category</h2>
          </div>

          <p>
            {availableCategories.length} categories available
          </p>
        </div>

        <div className="categories-grid">

          {availableCategories.map((category) => {
            const details = categoryDetails[category.name] || {
              icon: <FaList />,
              description:
                category.description ||
                'Explore our products in this category.',
              color: 'devices',
            }

            const productCount = products.filter(
              (product) =>
                product.category === category.name &&
                product.isApproved
            ).length

            return (
              <Link
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className={`category-card ${details.color}`}
                key={category.id}
              >

                <div className="category-card-top">

                  <div className="category-icon">
                    {details.icon}
                  </div>

                  <span className="category-product-count">
                    {productCount} Products
                  </span>

                </div>

                <div className="category-card-content">
                  <h3>{category.name}</h3>

                  <p>
                    {details.description}
                  </p>
                </div>

                <div className="category-card-link">
                  <span>Explore Category</span>
                  <FaArrowRight />
                </div>

              </Link>
            )
          })}

          {availableCategories.length === 0 && (
            <div className="categories-empty">
              <h3>No Categories Available</h3>
              <p>Check back later for new categories.</p>
            </div>
          )}

        </div>

        <div className="categories-bottom">
          <div>
            <h2>Looking for something specific?</h2>

            <p>
              Browse our complete collection of medical products.
            </p>
          </div>

          <Link to="/products">
            View All Products
            <FaArrowRight />
          </Link>
        </div>

      </div>
    </section>
  )
}

export default Categories