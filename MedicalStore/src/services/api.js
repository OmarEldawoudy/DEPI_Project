// src/services/api.js
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5091',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Remove the session from this browser. One place, so nothing is left behind.
export const clearSession = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

// A 401 means the token is missing, expired or rejected: drop it and go sign in.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || ''
    const isLoginRequest = url.includes('/api/Auth/login')

    if (err.response?.status === 401 && !isLoginRequest) {
      clearSession()

      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign('/login')
      }
    }

    return Promise.reject(err)
  }
)

// Turn any error into one sentence a customer can read.
export const getError = (err) => {
  const data = err.response?.data

  if (typeof data === 'string' && data.trim()) return data
  if (data?.message) return data.message

  if (data?.errors) {
    const first = Object.values(data.errors).flat().filter(Boolean)[0]
    if (first) return first
  }

  if (data?.title) return data.title

  if (err.code === 'ERR_NETWORK') {
    return 'Cannot reach the API. Is the backend running?'
  }

  if (err.code === 'ECONNABORTED') return 'The request timed out. Try again.'

  const status = err.response?.status

  if (status === 401) return 'Your session expired. Please sign in again.'
  if (status === 403) return 'You do not have permission to do this.'
  if (status === 404) return 'This item no longer exists.'
  if (status === 409) return 'This already exists.'
  if (status >= 500) return 'The server had a problem. Try again in a moment.'

  return 'Something went wrong. Please try again.'
}

export default api
