"use client"

import type React from "react"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, AlertCircle, CheckCircle } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

interface LoginResponse {
  success?: boolean
  error?: string
  details?: any[]
}

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [loginResponse, setLoginResponse] = useState<LoginResponse | null>(null)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })



  const { login } = useAuth()

  const router = useRouter()
  const searchParams = useSearchParams()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Login form submitted', formData)
    setIsLoading(true)
    setLoginResponse(null)

    try {
      console.log('Calling login function...')
      const result = await login(formData.email, formData.password)
      console.log('Login result:', result)

      if (result.success) {
        // Get redirect path from URL or use default based on role
        const redirectParam = searchParams.get('redirect')
        const defaultPath = result.user?.role === 'student' 
          ? '/student-dashboard' 
          : '/teacher-dashboard'
        
        const redirectPath = redirectParam || defaultPath
        console.log('Redirecting to:', redirectPath)

        router.push(redirectPath)
      } else {
        console.error('Login failed:', result.error)
        setLoginResponse(result)
      }
    } catch (error) {
      console.error('Login error:', error)
      setLoginResponse({ error: 'Network error. Please check your connection and try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  return (
    <div className="space-y-4">
      {/* Error/Success Messages */}
      {loginResponse && (
        <div className={`p-3 rounded-md text-sm ${
          loginResponse.success 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          <div className="flex items-start gap-2">
            {loginResponse.success ? (
              <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            )}
            <div className="flex-1">
              <p className="font-medium">
                {loginResponse.success ? 'Success!' : 'Error'}
              </p>
              <p className="text-xs mt-1">
                {loginResponse.success ? 'Redirecting to your dashboard...' : loginResponse.error}
              </p>
              {loginResponse.details && (
                <ul className="text-xs mt-2 list-disc list-inside">
                  {loginResponse.details.map((detail: any, index: number) => (
                    <li key={index}>{detail.message}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Field */}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
            disabled={isLoading}
            className="bg-background border-border focus:border-primary"
          />
        </div>

        {/* Password Field */}
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="bg-background border-border focus:border-primary pr-10"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isLoading}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Eye className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>
          </div>
        </div>

        {/* Forgot Password */}
        <div className="text-right">
          <Button 
            variant="link" 
            className="text-sm text-primary p-0 h-auto"
            disabled={isLoading}
            onClick={() => router.push('/forgot-password')}
          >
            Forgot password?
          </Button>
        </div>

        {/* Submit Button */}
        <Button 
          type="submit" 
          className="w-full" 
          disabled={isLoading}
        >
          {isLoading ? "Signing in..." : "Sign In"}
        </Button>

        {/* Register Link */}
        <div className="text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Button
            variant="link"
            className="text-primary p-0 h-auto text-sm"
            disabled={isLoading}
            onClick={() => router.push('/register')}
          >
            Sign up here
          </Button>
        </div>
      </form>
    </div>
  )
}