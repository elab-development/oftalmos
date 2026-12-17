import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

interface ProtectedRouteProps {
  allowedRoles?: string[]
  children: ReactNode
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { isAuthenticated, roleName, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-stone-500">
        Provera naloga...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/prijava" state={{ from: location }} replace />
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const normalizedRole = (roleName ?? '').toUpperCase()
    const isAllowed = allowedRoles.some((r) => r.toUpperCase() === normalizedRole)
    if (!isAllowed) {
      return <Navigate to="/" replace />
    }
  }

  return <>{children}</>
}