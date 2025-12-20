import { ComponentType } from 'react'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'

interface WithAuthOptions {
  requiredRole?: 'student' | 'teacher'
  redirectTo?: string
}

export function withAuth<P extends object>(
  WrappedComponent: ComponentType<P>,
  options?: WithAuthOptions
) {
  const AuthenticatedComponent = (props: P) => (
    <ProtectedRoute 
      requiredRole={options?.requiredRole}
      redirectTo={options?.redirectTo}
    >
      <WrappedComponent {...props} />
    </ProtectedRoute>
  )

  AuthenticatedComponent.displayName = `withAuth(${WrappedComponent.displayName || WrappedComponent.name})`
  
  return AuthenticatedComponent
}