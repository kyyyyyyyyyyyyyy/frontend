import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function PublicOnlyRoute() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen font-body-md text-on-surface-variant">Loading…</div>
    )
  }

  return isAuthenticated ? <Navigate to="/app/dashboard" replace /> : <Outlet />
}
