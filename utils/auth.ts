// utils/auth.ts
"use client"

// Safe localStorage operations that handle SSR
export const authStorage = {
  getToken: (): string | null => {
    if (typeof window === 'undefined') return null
    try {
      return localStorage.getItem('auth_token')
    } catch (error) {
      console.warn('Failed to get auth token from localStorage:', error)
      return null
    }
  },

  setToken: (token: string): void => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem('auth_token', token)
      // Also set in cookie for middleware access
      if (typeof document !== 'undefined') {
        document.cookie = `auth_token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Strict`
      }
    } catch (error) {
      console.warn('Failed to set auth token:', error)
    }
  },

  removeToken: (): void => {
    if (typeof window === 'undefined') return
    try {
      localStorage.removeItem('auth_token')
      // Also remove cookie
      if (typeof document !== 'undefined') {
        document.cookie = 'auth_token=; path=/; max-age=0; SameSite=Strict'
      }
    } catch (error) {
      console.warn('Failed to remove auth token:', error)
    }
  },

  getUser: (): any | null => {
    if (typeof window === 'undefined') return null
    try {
      const userData = localStorage.getItem('auth_user')
      return userData ? JSON.parse(userData) : null
    } catch (error) {
      console.warn('Failed to get user data from localStorage:', error)
      return null
    }
  },

  setUser: (user: any): void => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem('auth_user', JSON.stringify(user))
    } catch (error) {
      console.warn('Failed to set user data in localStorage:', error)
    }
  },

  removeUser: (): void => {
    if (typeof window === 'undefined') return
    try {
      localStorage.removeItem('auth_user')
    } catch (error) {
      console.warn('Failed to remove user data from localStorage:', error)
    }
  },

  clear: (): void => {
    authStorage.removeToken()
    authStorage.removeUser()
  },

  // Check if we have valid auth data without making API calls
  hasValidSession: (): boolean => {
    const token = authStorage.getToken()
    const user = authStorage.getUser()
    return !!(token && user && user.id)
  }
}

// Token validation utility
export const isTokenExpired = (token: string): boolean => {
  if (!token) return true
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const currentTime = Date.now() / 1000
    return payload.exp < currentTime
  } catch (error) {
    console.warn('Failed to parse token:', error)
    return true
  }
}

// Retry mechanism for failed API calls
export const retryApiCall = async (
  apiCall: () => Promise<Response>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<Response | null> => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await apiCall()
      return response
    } catch (error) {
      console.warn(`API call attempt ${i + 1} failed:`, error)
      if (i === maxRetries - 1) {
        return null
      }
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)))
    }
  }
  return null
}