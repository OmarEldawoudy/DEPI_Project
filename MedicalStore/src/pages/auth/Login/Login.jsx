import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaEnvelope, FaLock, FaHeartbeat } from 'react-icons/fa'
import { toast } from 'react-toastify'
import { useAuth } from '../../../context/AuthContext'
import { getError } from '../../../services/api'

import './Login.css'

function Login() {
  const { login } = useAuth()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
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

    const email = formData.email.trim()

    if (!email || !formData.password) {
      toast.error('Please enter your email and password.')
      return
    }

    try {
      const user = await login(email, formData.password)
      toast.success('Welcome back!')
      const isAdmin = user.role === 1 || user.role === 'Admin'
      // full reload so the data contexts reload with the new token
      window.location.href = isAdmin ? '/admin' : '/'
    } catch (err) {
      toast.error(getError(err))
    }
  }

  return (
    <section className="auth-page">

      <div className="auth-container">

        {/* Left Side */}
        <div className="auth-visual">
          <div className="auth-visual-content">

            <Link to="/" className="auth-brand">
              <FaHeartbeat />
              <span>Medical<span>Store</span></span>
            </Link>

            <div className="auth-visual-message">
              <span>YOUR HEALTH, OUR PRIORITY</span>

              <h1>
                Healthcare essentials,
                <br />
                just a click away.
              </h1>

              <p>
                Discover reliable medical supplies and healthcare
                essentials in one convenient place.
              </p>
            </div>

            <div className="auth-visual-footer">
              <span>Care. Quality. Convenience.</span>
            </div>

          </div>
        </div>

        {/* Right Side */}
        <div className="auth-form-side">

          <div className="auth-form-wrapper">

            <div className="auth-mobile-brand">
              <FaHeartbeat />
              <span>Medical<span>Store</span></span>
            </div>

            <div className="auth-heading">
              <span>WELCOME BACK</span>
              <h2>Sign In</h2>
              <p>Enter your account details to continue.</p>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="auth-field">
                <label htmlFor="login-email">Email Address</label>

                <div className="auth-input-wrapper">
                  <FaEnvelope />

                  <input
                    id="login-email"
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

              <div className="auth-field">
                <label htmlFor="login-password">Password</label>

                <div className="auth-input-wrapper">
                  <FaLock />

                  <input
                    id="login-password"
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                    minLength="6"
                  />
                </div>
              </div>

              <div className="auth-options">
                <label className="remember-option">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                  />

                  <span>Remember me</span>
                </label>

                <Link to="/forgot-password">
                  Forgot Password?
                </Link>
              </div>

              <button type="submit" className="auth-submit-btn">
                Sign In
              </button>

            </form>

            <div className="auth-switch">
              Don't have an account?

              <Link to="/register">
                Create Account
              </Link>
            </div>

            <Link to="/" className="auth-back-home">
              Back to Home
            </Link>

          </div>
        </div>

      </div>
    </section>
  )
}

export default Login