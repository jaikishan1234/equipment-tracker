import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth.js'

export function PublicRoute() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return <p>Loading...</p>
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
