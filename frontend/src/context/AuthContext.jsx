import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api'

const AuthContext = createContext()

// Mini-Auth-Context: hält User + Token-State (für dieses Projekt reicht localStorage).
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Beim App-Start einmal prüfen, ob ein Token existiert und gültig ist.
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }

    try {
      const response = await authAPI.getMe()
      if (response.success) {
        setUser(response.data)
      }
    } catch (error) {
      console.error('Auth check failed:', error)
      localStorage.removeItem('token')
    } finally {
      setLoading(false)
    }
  }

  const login = async (username, password) => {
    try {
      const response = await authAPI.login(username, password)
      if (response.success && response.data.token) {
        localStorage.setItem('token', response.data.token)
        setUser(response.data.user)
        return { success: true }
      }
      return { success: false, error: response.message || 'Login fehlgeschlagen' }
    } catch (error) {
      console.error('Login error:', error)
      const errorMessage = error.message || error.error || 'Login fehlgeschlagen'
      return { success: false, error: errorMessage }
    }
  }

  const register = async (username, password) => {
    try {
      const response = await authAPI.register(username, password)
      if (response.success && response.data.token) {
        localStorage.setItem('token', response.data.token)
        setUser(response.data.user)
        return { success: true }
      }
      return { success: false, error: response.message || 'Registrierung fehlgeschlagen' }
    } catch (error) {
      console.error('Registration error:', error)
      const errorMessage = error.message || error.error || 'Registrierung fehlgeschlagen'
      return { success: false, error: errorMessage }
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
    window.location.href = '/'
  }

  const isAdmin = () => user?.role === 'admin'

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAdmin,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
