"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setLoginResponse(null)

    try {
      const result = await login(formData.email, formData.password)

      if (result.success) {
        // Show success alert
        alert('Login successful! Redirecting...')
        
        // Immediate redirect without delay
        const redirectPath = result.user?.role === 'student' 
          ? '/student-dashboard' 
          : '/teacher-dashboard'

        router.push(redirectPath)
      } else {
        // Show error alert
        alert(result.error || 'Login failed. Please try again.')
      }
    } catch (error) {
      console.error('Login error:', error)
      alert('Network error. Please check your connection and try again.')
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