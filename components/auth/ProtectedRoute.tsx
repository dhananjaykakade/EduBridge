"use client"

import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"
import { useEffect, ReactNode } from "react"
import { Loader2 } from "lucide-react"
import { FullScreenEducationalLoader } from "@/components/ui/educational-loader"

interface ProtectedRouteProps {
  children: ReactNode
  requiredRole?: 'student' | 'teacher'
  redirectTo?: string
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole,
  redirectTo = '/login'
}) => {
  const { user, loading, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push(redirectTo)
      return
    }

    if (!loading && user && requiredRole && user.role !== requiredRole) {
      // Redirect based on role
      const roleRedirect = user.role === 'student' ? '/student-dashboard' : '/teacher-dashboard'
      router.push(roleRedirect)
    }
  }, [loading, isAuthenticated, user, requiredRole, redirectTo, router])

  if (loading) {
    return <FullScreenEducationalLoader message="Verifying your access..." />
  }

  if (!isAuthenticated) {
    return null // Will redirect in useEffect
  }

  if (requiredRole && user?.role !== requiredRole) {
    return null // Will redirect in useEffect
  }

  return <>{children}</>
}