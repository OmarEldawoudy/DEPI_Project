import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaHeartbeat,
} from 'react-icons/fa'

import { toast } from 'react-toastify'
import { useAuth } from '../../../context/AuthContext'
import { getError } from '../../../services/api'

import './Register.css'

function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  })

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const fullName = formData.fullName.trim()
    const email = formData.email.trim()
    const phone = formData.phone.trim()

    if (!fullName || !email || !phone) {
      toast.error('Please fill in all required fields.')
      return
    }

    if (fullName.length < 3) {
      toast.error('Full name must be at least 3 characters.')
      return
    }

    const phoneRegex = /^\+?[0-9\s-]{10,15}$/

    if (!phoneRegex.test(phone)) {
      toast.error('Please enter a valid phone number.')
      return
    }

    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }

    if (!formData.agreeTerms) {
      toast.error('Please agree to the terms and conditions.')
      return
    }

    try {
      await register({ ...formData, fullName, email, phone })
      toast.success('Account created. Please sign in.')
      navigate('/login')
    } catch (err) {
      toast.error(getError(err))
    }
  }

  return (
    <section className="register-page">

      <div className="register-container">

        <div className="register-decoration">
          <div className="register-decoration-content">

            <Link to="/" className="register-brand">
              <FaHeartbeat />
              <span>Medical<span>Store</span></span>
            </Link>

            <div>
              <span>JOIN OUR COMMUNITY</span>

              <h1>
                Better care starts
                <br />
                with the right choice.
              </h1>

              <p>
                Create your account and explore a convenient
                way to shop for medical and healthcare supplies.
              </p>
            </div>

            <div className="register-decoration-bottom">
              Your health matters.
            </div>

          </div>
        </div>

        <div className="register-form-side">

          <div className="register-form-wrapper">

            <div className="register-mobile-brand">
              <FaHeartbeat />
              <span>Medical<span>Store</span></span>
            </div>

            <div className="register-heading">
              <span>GET STARTED</span>
              <h2>Create Account</h2>
              <p>Fill in your information to create an account.</p>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="register-field">
                <label htmlFor="register-name">Full Name</label>

                <div className="register-input">
                  <FaUser />

                  <input
                    id="register-name"
                    type="text"
                    name="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                    minLength="3"
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="register-email">Email Address</label>

                <div className="register-input">
                  <FaEnvelope />

                  <input
                    id="register-email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="register-phone">Phone Number</label>

                <div className="register-input">
                  <FaPhone />

                  <input
                    id="register-phone"
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    required
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="register-password">Password</label>

                <div className="register-input">
                  <FaLock />

                  <input
                    id="register-password"
                    type="password"
                    name="password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                    minLength="8"
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="confirm-password">Confirm Password</label>

                <div className="register-input">
                  <FaLock />

                  <input
                    id="confirm-password"
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                    minLength="8"
                  />
                </div>
              </div>

              <label className="register-terms">
                <input
                  type="checkbox"
                  name="agreeTerms"
                  checked={formData.agreeTerms}
                  onChange={handleChange}
                />

                <span>
                  I agree to the Terms & Conditions.
                </span>
              </label>

              <button type="submit" className="register-submit-btn">
                Create Account
              </button>

            </form>

            <div className="register-login">
              Already have an account?

              <Link to="/login">
                Sign In
              </Link>
            </div>

            <Link to="/" className="register-back-home">
              Back to Home
            </Link>

          </div>
        </div>

      </div>
    </section>
  )
}

export default Register