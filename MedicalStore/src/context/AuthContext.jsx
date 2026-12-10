// src/context/AuthContext.jsx
import { createContext, useContext, useState } from 'react'
import api, { clearSession } from '../services/api'

const AuthContext = createContext()

const readStoredUser = () => {
    try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
}

// A token that already expired is not a session, even if it is still in storage.
const hasValidToken = () => {
    const token = localStorage.getItem('token')
    if (!token) return false

    try {
        const payload = JSON.parse(
            atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))
        )

        if (!payload.exp) return true
        return payload.exp * 1000 > Date.now()
    } catch {
        return false
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        if (!hasValidToken()) {
            clearSession()
            return null
        }

        return readStoredUser()
    })

    const login = async (email, password) => {
        const { data } = await api.post('/api/Auth/login', { email, password })
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
        setUser(data.user)
        return data.user
    }

    const register = async (form) => {
        await api.post('/api/Users/register', {
            fullName: form.fullName,
            email: form.email,
            phone: form.phone,
            password: form.password,
            confirmPassword: form.confirmPassword,
        })
    }

    const logout = () => {
        clearSession()
        setUser(null)
    }

    // role may come as 1 / 2 or "Admin" / "Customer"
    const isAdmin = user?.role === 1 || user?.role === 'Admin'
    const isLoggedIn = Boolean(user)

    return (
        <AuthContext.Provider
            value={{ user, login, register, logout, isAdmin, isLoggedIn }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)
