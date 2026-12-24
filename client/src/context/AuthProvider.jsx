import { useEffect, useState } from 'react'
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../features/auth/auth.api.js'
import { AuthContext } from './AuthContext.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function restoreSession() {
      try {
        const response = await getCurrentUser()
        setUser(response.data)
      } catch (error) {
        if (error.response?.status === 401) {
          setUser(null)
        } else {
          console.error('Failed to restore session')
        }
      } finally {
        setLoading(false)
      }
    }

    restoreSession()
  }, [])

  async function login(data) {
    const response = await loginUser(data)
    setUser(response.data)
    return response
  }

  async function register(data) {
    return registerUser(data)
  }

  async function logout() {
    const response = await logoutUser()
    setUser(null)
    return response
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
