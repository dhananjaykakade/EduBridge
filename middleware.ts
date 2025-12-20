import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Define public routes that don't need authentication
const publicRoutes = ['/', '/login', '/register']

// Define protected routes that require authentication
const protectedRoutes = [
  '/student-dashboard',
  '/teacher-dashboard',
  '/profile',
  '/flashcards',
  '/feed',
  '/chat',
  '/upload-notes',
  '/notes',
  '/teacher-chat',
  '/verification',
  '/students',
  '/settings'
]

// Define role-specific routes
const studentOnlyRoutes = ['/student-dashboard', '/feed']
const teacherOnlyRoutes = ['/teacher-dashboard', '/teacher-chat', '/verification', '/students']

// Simple JWT decode function for Edge Runtime (no verification, just decode)
function decodeJWT(token: string): any {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    
    const payload = parts[1]
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    
    // Check if token is expired
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      return null
    }
    
    return decoded
  } catch (error) {
    console.error('JWT decode error:', error)
    return null
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Allow public routes without any checks
  const isPublicRoute = publicRoutes.some(route => pathname === route || pathname.startsWith(route + '/'))
  if (isPublicRoute) {
    return NextResponse.next()
  }
  
  // Check if the current path is a protected route
  const isProtectedRoute = protectedRoutes.some(route => 
    pathname.startsWith(route)
  )
  
  if (!isProtectedRoute) {
    return NextResponse.next()
  }
  
  // Get the auth token from cookies or headers
  const token = request.cookies.get('auth_token')?.value || 
                request.headers.get('authorization')?.replace('Bearer ', '')
  
  // If no token, redirect to login
  if (!token) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }
  
  // Decode the token (Edge Runtime compatible)
  const decoded = decodeJWT(token)
  
  if (!decoded || !decoded.userId) {
    console.log('Invalid or expired token')
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }
  
  const userRole = decoded.role
  
  // Check role-based access
  const isStudentOnlyRoute = studentOnlyRoutes.some(route => pathname.startsWith(route))
  const isTeacherOnlyRoute = teacherOnlyRoutes.some(route => pathname.startsWith(route))
  
  if (isStudentOnlyRoute && userRole !== 'student') {
    return NextResponse.redirect(new URL('/teacher-dashboard', request.url))
  }
  
  if (isTeacherOnlyRoute && userRole !== 'teacher') {
    return NextResponse.redirect(new URL('/student-dashboard', request.url))
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
