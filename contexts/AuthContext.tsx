// contexts/AuthContext.tsx
"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { authStorage, isTokenExpired, retryApiCall } from '@/utils/auth'

interface User {
  id: string
  email: string
  fullName: string
  role: 'student' | 'teacher'
  anonymousName?: string
  subjects: string[]
  emailVerified: boolean
  isActive: boolean
  createdAt: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string; user?: User; details?: any[] }>
  logout: () => Promise<void>
  isAuthenticated: boolean
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Refresh user data from API
  const refreshUser = async () => {
    const token = authStorage.getToken()
    if (!token) return

    try {
      const response = await retryApiCall(() =>
        fetch('/api/auth/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        })
      )

      if (response && response.ok) {
        const { user: verifiedUser } = await response.json()
        setUser(verifiedUser)
        authStorage.setUser(verifiedUser)
      }
    } catch (error) {
      console.error('Failed to refresh user:', error)
    }
  }

  // Check if user is logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = authStorage.getToken()
        const storedUser = authStorage.getUser()
        
        if (token && storedUser) {
          // Check if token is expired
          if (isTokenExpired(token)) {
            console.log('Token expired, clearing auth')
            authStorage.clear()
            setUser(null)
            setLoading(false)
            return
          }

          // Set user immediately from localStorage for better UX
          setUser(storedUser)
          
          // Then verify token is still valid in background
          try {
            const response = await retryApiCall(() =>
              fetch('/api/auth/verify', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                }
              })
            )
            
            if (response && response.ok) {
              const { user: verifiedUser } = await response.json()
              // Only update user if data has changed
              if (JSON.stringify(verifiedUser) !== JSON.stringify(storedUser)) {
                setUser(verifiedUser)
                authStorage.setUser(verifiedUser)
              }
            } else if (response && response.status === 401) {
              // Only clear storage if token is definitely invalid
              console.log('Token invalid, clearing auth')
              authStorage.clear()
              setUser(null)
            }
            // For network errors (no response), keep user logged in
          } catch (error) {
            console.error('Token verification failed, but keeping user logged in:', error)
            // Keep the user from localStorage - they might be offline
          }
        }
      } catch (error) {
        console.error('Auth check error:', error)
        // On critical errors, only clear if we can't recover
        if (!authStorage.hasValidSession()) {
          authStorage.clear()
          setUser(null)
        }
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = async (email: string, password: string) => {
    setLoading(true)
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })
      
      const data = await response.json()
      
      if (data.success && data.user && data.token) {
        setUser(data.user)
        authStorage.setToken(data.token)
        authStorage.setUser(data.user)
        return { success: true, user: data.user }
      } else {
        return { success: false, error: data.error || 'Login failed', details: data.details }
      }
    } catch (error) {
      console.error('Login error:', error)
      return { success: false, error: 'Network error. Please try again.' }
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    setLoading(true)
    
    try {
      // Call logout API to invalidate token server-side (optional)
      const token = authStorage.getToken()
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
      }
    } catch (error) {
      console.error('Logout API error:', error)
    } finally {
      // Always clear local storage and state
      authStorage.clear()
      setUser(null)
      setLoading(false)
    }
  }

  const value: AuthContextType = {
    user,
    loading,
    login,
    logout,
    
    refreshUser,
    isAuthenticated: !!user
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}