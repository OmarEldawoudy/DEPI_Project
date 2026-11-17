import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaEnvelope, FaArrowLeft, FaLock } from 'react-icons/fa'
import { toast } from 'react-toastify'

import './ForgotPassword.css'

function ForgotPassword() {
  const [email, setEmail] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      toast.error('Please enter your email address.')
      return
    }

    toast.info(
      'Password reset will be connected to the backend later.'
    )
  }

  return (
    <section className="forgot-password-page">
      <div className="forgot-password-container">

        <div className="forgot-password-icon">
          <FaLock />
        </div>

        <h2>Forgot Password?</h2>

        <p className="forgot-password-description">
          Don't worry! Enter your email address and we'll help you
          reset your password.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="forgot-password-input-group">
            <label htmlFor="email">Email Address</label>

            <div className="forgot-password-input-wrapper">
              <FaEnvelope />

              <input
                type="email"
                id="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
          </div>

          <button
            type="submit"
            className="forgot-password-submit"
          >
            Send Reset Link
          </button>
        </form>

        <Link to="/login" className="forgot-password-back">
          <FaArrowLeft />
          Back to Login
        </Link>

      </div>
    </section>
  )
}

export default ForgotPassword