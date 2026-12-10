import { Link } from 'react-router-dom'

import {
  FaStethoscope,
  FaArrowRight,
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
} from 'react-icons/fa'

import { useCategories } from '../../../context/CategoriesContext'

import './Footer.css'

// ── Your links: edit only this block ─────────────────────────────────────────
// Paste the full URL of each profile. An empty value hides that icon, so the
// footer never points at a profile that is not yours.
const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/omar.eldawoudy.5',
  instagram: 'https://www.instagram.com/omar___eldawoudy',
  linkedin: 'https://www.linkedin.com/in/omar-ismail-eldawoudy',
}

// "Need Help?" opens WhatsApp on this number, with the message below ready to
// send. The number is written with the country code, no + and no spaces.
const SUPPORT_WHATSAPP_NUMBER = '201027581055'
const SUPPORT_MESSAGE = 'Hello Medical Store, I need help with my order.'

const WHATSAPP_URL =
  `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=` +
  encodeURIComponent(SUPPORT_MESSAGE)

function Footer() {
  const { categories } = useCategories()

  const hasSocials = Object.values(SOCIAL_LINKS).some(Boolean)

  const currentYear = new Date().getFullYear()

  return (
    <footer className="main-footer">

      {/* Main Footer */}

      <div className="footer-main">

        <div className="footer-container">

          {/* Brand Section */}

          <div className="footer-brand">

            <Link to="/" className="footer-logo">

              <div className="footer-logo-icon">
                <FaStethoscope />
              </div>

              <div className="footer-logo-text">
                <h2>
                  Medical <span>Store</span>
                </h2>

                <small>Your Health, Our Priority</small>
              </div>

            </Link>

            <p className="footer-description">
              Your trusted destination for quality medical supplies
              and healthcare equipment. We make healthcare products
              accessible, simple, and convenient.
            </p>

            {hasSocials && (
              <div className="footer-socials">

                <span>Follow Us</span>

                <div className="footer-social-icons">
                  {SOCIAL_LINKS.facebook && (
                    <a
                      href={SOCIAL_LINKS.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                    >
                      <FaFacebookF />
                    </a>
                  )}

                  {SOCIAL_LINKS.instagram && (
                    <a
                      href={SOCIAL_LINKS.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                    >
                      <FaInstagram />
                    </a>
                  )}

                  {SOCIAL_LINKS.linkedin && (
                    <a
                      href={SOCIAL_LINKS.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                    >
                      <FaLinkedinIn />
                    </a>
                  )}
                </div>

              </div>
            )}

          </div>

          {/* Quick Links */}

          <div className="footer-column">

            <h3>Quick Links</h3>

            <ul>
              <li>
                <Link to="/">Home</Link>
              </li>

              <li>
                <Link to="/products">All Products</Link>
              </li>

              <li>
                <Link to="/categories">Categories</Link>
              </li>

              <li>
                <Link to="/cart">Shopping Cart</Link>
              </li>

              <li>
                <Link to="/account">My Account</Link>
              </li>
            </ul>

          </div>

          {/* Categories */}

          <div className="footer-column">

            <h3>Our Categories</h3>

            <ul>
              {categories.slice(0, 5).map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/products?category=${encodeURIComponent(category.name)}`}
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>

          </div>

          {/* Customer Service */}

          <div className="footer-column footer-service">

            <h3>Customer Service</h3>

            <ul>
              <li>
                <Link to="/login">Sign In</Link>
              </li>

              <li>
                <Link to="/register">Create Account</Link>
              </li>

              <li>
                <Link to="/products">Browse Products</Link>
              </li>

              <li>
                <Link to="/cart">View Cart</Link>
              </li>
            </ul>

            <a
              className="footer-help-box"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none' }}
              aria-label="Chat with us on WhatsApp"
            >

              <div className="footer-help-icon">
                <FaArrowRight />
              </div>

              <div>
                <strong>Need Help?</strong>
                <p>We're here to make your shopping easier.</p>
              </div>

            </a>

          </div>

        </div>

      </div>

      {/* Footer Bottom */}

      <div className="footer-bottom">

        <div className="footer-container">

          <p>
            © {currentYear} Medical Store.
            All rights reserved.
          </p>

          <p className="footer-bottom-tagline">
            Made with care for better healthcare.
          </p>

        </div>

      </div>

    </footer>
  )
}

export default Footer