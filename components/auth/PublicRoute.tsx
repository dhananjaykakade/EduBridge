"use client"

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, ReactNode } from 'react'
import { FullScreenEducationalLoader } from '@/components/ui/educational-loader'

interface PublicRouteProps {
  children: ReactNode
  redirectIfAuthenticated?: boolean
  redirectTo?: string
}

export const PublicRoute: React.FC<PublicRouteProps> = ({ 
  children, 
  redirectIfAuthenticated = true,
  redirectTo
}) => {
  const { user, loading, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // Only redirect if we're not loading and user is definitely authenticated
    if (!loading && isAuthenticated && user && redirectIfAuthenticated) {
      if (redirectTo) {
        router.push(redirectTo)
      } else {
        // Redirect based on user role
        const roleRedirect = user.role === 'student' ? '/student-dashboard' : '/teacher-dashboard'
        router.push(roleRedirect)
      }
    }
  }, [loading, isAuthenticated, user, redirectIfAuthenticated, redirectTo, router])

  // Don't show any loading states - let the page render immediately
  // If user is authenticated, the useEffect will redirect
  return <>{children}</>
}