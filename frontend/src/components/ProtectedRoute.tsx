import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { ReactNode } from 'react'

interface ProtectedRouteProps {
  allowedRoles?: string[]
  children: ReactNode
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { isAuthenticated, roleName, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500">
        Učitavanje...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/prijava" replace />
  }

  if (allowedRoles && (!roleName || !allowedRoles.includes(roleName))) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}