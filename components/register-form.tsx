"use client"

import type React from "react"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Eye, EyeOff, Loader2, User, GraduationCap, Shuffle, CheckCircle, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

type UserRole = "student" | "teacher"

interface ApiResponse {
  success?: boolean;
  error?: string;
  message?: string;
  details?: any[];
  user?: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    anonymousName?: string;
    subjects: string;
  };
}

const generateAnonymousName = (): string => {
  const adjectives = [
    "Curious",
    "Bright",
    "Eager",
    "Smart",
    "Quick",
    "Clever",
    "Sharp",
    "Wise",
    "Bold",
    "Creative",
    "Focused",
    "Diligent",
    "Brilliant",
    "Keen",
    "Alert",
    "Astute",
    "Gifted",
    "Talented",
    "Skilled",
    "Able",
  ]
  const nouns = [
    "Scholar",
    "Learner",
    "Student",
    "Thinker",
    "Explorer",
    "Seeker",
    "Mind",
    "Brain",
    "Genius",
    "Ace",
    "Star",
    "Champion",
    "Hero",
    "Wizard",
    "Master",
    "Expert",
    "Prodigy",
    "Wonder",
    "Phoenix",
    "Eagle",
  ]

  const randomAdjective = adjectives[Math.floor(Math.random() * adjectives.length)]
  const randomNoun = nouns[Math.floor(Math.random() * nouns.length)]
  const randomNumber = Math.floor(Math.random() * 999) + 1

  return `${randomAdjective}${randomNoun}${randomNumber}`
}

export function RegisterForm() {
  const searchParams = useSearchParams()
  const initialRole = (searchParams.get("role") as UserRole) || "student"

  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole)
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [anonymousName, setAnonymousName] = useState(generateAnonymousName())
  const [apiResponse, setApiResponse] = useState<ApiResponse | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    subjects: [] as string[],
  })

  // Validation states
  const [validationErrors, setValidationErrors] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    subjects: "",
  })

  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
    subjects: false,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setApiResponse(null)

    // Retry mechanism for network issues
    const maxRetries = 2;
    let lastError: any = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        if (attempt > 0) {
          // Add a small delay before retry
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }

        const registrationData = {
          role: selectedRole,
          name: formData.name,
          email: formData.email,
          password: formData.password,
          subjects: formData.subjects.join(','),
          ...(selectedRole === "student" && { anonymousName }),
        }

        // Create an AbortController for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(registrationData),
          signal: controller.signal,
        })

        clearTimeout(timeoutId);

        if (!response.ok) {
          // Handle HTTP errors
          let errorData: ApiResponse;
          try {
            errorData = await response.json();
          } catch {
            errorData = { error: `Server error: ${response.status} ${response.statusText}` };
          }
          setApiResponse(errorData);
          return;
        }

        const data: ApiResponse = await response.json()
        setApiResponse(data)

        if (data.success) {
          // Reset form on success
          setFormData({
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
            subjects: [],
          })
          if (selectedRole === "student") {
            setAnonymousName(generateAnonymousName())
          }
        }
        
        // If we get here, the request was successful, break out of retry loop
        break;

      } catch (error) {
        lastError = error;
        console.error(`Registration attempt ${attempt + 1} failed:`, error);
        
        // If this is the last attempt, handle the error
        if (attempt === maxRetries) {
          // Provide more specific error messages based on error type
          let errorMessage = 'Network error. Please try again.';
          
          if (error instanceof TypeError && error.message.includes('fetch')) {
            errorMessage = 'Unable to connect to the server. Please check your internet connection and try again.';
          } else if (error instanceof Error && error.name === 'AbortError') {
            errorMessage = 'Request timed out. Please try again.';
          } else if (error instanceof Error) {
            errorMessage = error.message;
          }
          
          setApiResponse({
            error: errorMessage,
          });
        }
      }
    }
    
    setIsLoading(false)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    // Mark field as touched
    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }))

    // Validate on keyup
    validateField(name, value)
  }

  const validateField = (fieldName: string, value: string) => {
    let error = ""

    switch (fieldName) {
      case "name":
        if (value.trim().length === 0) {
          error = "Name is required"
        } else if (value.trim().length < 2) {
          error = "Name must be at least 2 characters"
        } else if (value.trim().length > 100) {
          error = "Name must be less than 100 characters"
        } else if (!/^[a-zA-Z\s]+$/.test(value)) {
          error = "Name can only contain letters and spaces"
        }
        break

      case "email":
        if (value.trim().length === 0) {
          error = "Email is required"
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = "Please enter a valid email address"
        }
        break

      case "password":
        if (value.length === 0) {
          error = "Password is required"
        } else if (value.length < 8) {
          error = "Password must be at least 8 characters"
        } else if (value.length > 100) {
          error = "Password must be less than 100 characters"
        } else if (!/(?=.*[a-z])/.test(value)) {
          error = "Password must contain at least one lowercase letter"
        } else if (!/(?=.*[A-Z])/.test(value)) {
          error = "Password must contain at least one uppercase letter"
        } else if (!/(?=.*\d)/.test(value)) {
          error = "Password must contain at least one number"
        }
        // Also validate confirm password if it has been touched
        if (touched.confirmPassword && formData.confirmPassword) {
          validateField("confirmPassword", formData.confirmPassword)
        }
        break

      case "confirmPassword":
        if (value.length === 0) {
          error = "Please confirm your password"
        } else if (value !== formData.password) {
          error = "Passwords do not match"
        }
        break

      case "subjects":
        if (!Array.isArray(value)) {
          error = "Invalid subjects data"
        } else if (value.length === 0) {
          error = "Please select at least one subject"
        }
        break
    }

    setValidationErrors((prev) => ({
      ...prev,
      [fieldName]: error,
    }))
  }

  const regenerateAnonymousName = () => {
    setAnonymousName(generateAnonymousName())
  }

  return (
    <div className="space-y-6">
      {/* API Response Messages */}
      {apiResponse && (
        <div className={cn(
          "p-4 rounded-md border flex items-start gap-3",
          apiResponse.success 
            ? "bg-green-50 border-green-200 text-green-800" 
            : "bg-red-50 border-red-200 text-red-800"
        )}>
          {apiResponse.success ? (
            <CheckCircle className="h-5 w-5 mt-0.5 text-green-600" />
          ) : (
            <AlertCircle className="h-5 w-5 mt-0.5 text-red-600" />
          )}
          <div className="flex-1">
            <p className="font-medium">
              {apiResponse.success ? 'Success!' : 'Error'}
            </p>
            <p className="text-sm mt-1">
              {apiResponse.success ? apiResponse.message : apiResponse.error}
            </p>
            {apiResponse.details && (
              <ul className="text-sm mt-2 list-disc list-inside">
                {apiResponse.details.map((detail, index) => (
                  <li key={index}>{detail.message}</li>
                ))}
              </ul>
            )}
            {apiResponse.user && (
              <div className="text-sm mt-2 p-2 bg-white/50 rounded border">
                <p><strong>Email:</strong> {apiResponse.user.email}</p>
                <p><strong>Role:</strong> {apiResponse.user.role}</p>
                {apiResponse.user.anonymousName && (
                  <p><strong>Anonymous Name:</strong> {apiResponse.user.anonymousName}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Role Selection */}
      <div className="space-y-3">
        <Label className="text-base font-medium">I am a...</Label>
        <div className="grid grid-cols-2 gap-3">
          <Card
            className={cn(
              "cursor-pointer transition-all duration-200 hover:shadow-md",
              selectedRole === "student"
                ? "border-primary bg-primary/5 shadow-md"
                : "border-border hover:border-primary/50",
            )}
            onClick={() => setSelectedRole("student")}
          >
            <CardContent className="flex flex-col items-center p-4">
              <User
                className={cn("h-8 w-8 mb-2", selectedRole === "student" ? "text-primary" : "text-muted-foreground")}
              />
              <span className={cn("font-medium", selectedRole === "student" ? "text-primary" : "text-foreground")}>
                Student
              </span>
              <span className="text-xs text-muted-foreground text-center mt-1">Ask doubts & learn</span>
            </CardContent>
          </Card>

          <Card
            className={cn(
              "cursor-pointer transition-all duration-200 hover:shadow-md",
              selectedRole === "teacher"
                ? "border-primary bg-primary/5 shadow-md"
                : "border-border hover:border-primary/50",
            )}
            onClick={() => setSelectedRole("teacher")}
          >
            <CardContent className="flex flex-col items-center p-4">
              <GraduationCap
                className={cn("h-8 w-8 mb-2", selectedRole === "teacher" ? "text-primary" : "text-muted-foreground")}
              />
              <span className={cn("font-medium", selectedRole === "teacher" ? "text-primary" : "text-foreground")}>
                Teacher
              </span>
              <span className="text-xs text-muted-foreground text-center mt-1">Help & guide students</span>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Registration Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {selectedRole === "student" && (
          <div className="space-y-2">
            <Label>Your Anonymous Name</Label>
            <div className="flex gap-2">
              <Input
                value={anonymousName}
                readOnly
                className="bg-muted border-border text-muted-foreground cursor-not-allowed"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={regenerateAnonymousName}
                className="shrink-0 bg-transparent"
              >
                <Shuffle className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              This anonymous name will be used to protect your identity. You can regenerate it but cannot edit it
              manually.
            </p>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            name="name"
            type="text"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            required
            className={cn(
              "bg-background border-border",
              touched.name && validationErrors.name ? "border-red-500 focus:border-red-500" :
              touched.name && !validationErrors.name && formData.name ? "border-green-500 focus:border-green-500" :
              "focus:border-primary"
            )}
          />
          {touched.name && validationErrors.name && (
            <p className="text-xs text-red-500 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {validationErrors.name}
            </p>
          )}
          {touched.name && !validationErrors.name && formData.name && (
            <p className="text-xs text-green-600 flex items-center gap-1">
              <CheckCircle className="h-3 w-3" />
              Looks good!
            </p>
          )}
          {selectedRole === "student" && (
            <p className="text-xs text-muted-foreground">
              Your real name is kept private and only used for account verification.
            </p>
          )}
        </div>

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
            className={cn(
              "bg-background border-border",
              touched.email && validationErrors.email ? "border-red-500 focus:border-red-500" :
              touched.email && !validationErrors.email && formData.email ? "border-green-500 focus:border-green-500" :
              "focus:border-primary"
            )}
          />
          {touched.email && validationErrors.email && (
            <p className="text-xs text-red-500 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {validationErrors.email}
            </p>
          )}
          {touched.email && !validationErrors.email && formData.email && (
            <p className="text-xs text-green-600 flex items-center gap-1">
              <CheckCircle className="h-3 w-3" />
              Valid email address
            </p>
          )}
        </div>

<div className="space-y-2">
  <Label htmlFor="subjects">
    {selectedRole === "student" ? "Subjects You're Studying" : "Subjects You Teach"}
  </Label>
  <div className="grid grid-cols-2 gap-2 p-3 border rounded-md bg-background">
    {[
      "Mathematics", "Physics", "Chemistry", "Biology", "Computer Science",
      "English", "History", "Geography", "Economics", "Business Studies",
      "Accountancy", "Political Science", "Psychology", "Sociology", "Philosophy"
    ].map((subject) => (
      <label
        key={subject}
        className={cn(
          "flex items-center gap-2 p-2 rounded-md border cursor-pointer transition-all hover:bg-accent/50",
          formData.subjects.includes(subject) 
            ? "bg-primary/10 border-primary text-primary font-medium" 
            : "border-border bg-background"
        )}
      >
        <input
          type="checkbox"
          checked={formData.subjects.includes(subject)}
          onChange={(e) => {
            const newSubjects = e.target.checked
              ? [...formData.subjects, subject]
              : formData.subjects.filter(s => s !== subject)
            
            setFormData((prev) => ({
              ...prev,
              subjects: newSubjects,
            }))
            setTouched((prev) => ({
              ...prev,
              subjects: true,
            }))
            validateField("subjects", newSubjects)
          }}
          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
        />
        <span className="text-sm">{subject}</span>
      </label>
    ))}
  </div>
  {touched.subjects && validationErrors.subjects && (
    <p className="text-xs text-red-500 flex items-center gap-1">
      <AlertCircle className="h-3 w-3" />
      {validationErrors.subjects}
    </p>
  )}
  {touched.subjects && !validationErrors.subjects && formData.subjects.length > 0 && (
    <p className="text-xs text-green-600 flex items-center gap-1">
      <CheckCircle className="h-3 w-3" />
      {formData.subjects.length} subject{formData.subjects.length !== 1 ? 's' : ''} selected
    </p>
  )}
  <p className="text-xs text-muted-foreground">
    Select all subjects that apply (you can choose multiple)
  </p>
</div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a strong password"
              value={formData.password}
              onChange={handleChange}
              required
              className={cn(
                "bg-background border-border pr-10",
                touched.password && validationErrors.password ? "border-red-500 focus:border-red-500" :
                touched.password && !validationErrors.password && formData.password ? "border-green-500 focus:border-green-500" :
                "focus:border-primary"
              )}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Eye className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>
          </div>
          {touched.password && validationErrors.password && (
            <p className="text-xs text-red-500 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {validationErrors.password}
            </p>
          )}
          {touched.password && !validationErrors.password && formData.password && (
            <p className="text-xs text-green-600 flex items-center gap-1">
              <CheckCircle className="h-3 w-3" />
              Strong password
            </p>
          )}
          {touched.password && formData.password && (
            <div className="space-y-1 mt-2">
              <div className="flex items-center gap-2 text-xs">
                <div className={cn(
                  "h-1 w-full rounded-full",
                  formData.password.length >= 8 ? "bg-green-500" : "bg-gray-200"
                )} />
                <span className={formData.password.length >= 8 ? "text-green-600" : "text-muted-foreground"}>
                  8+ chars
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className={cn(
                  "h-1 w-full rounded-full",
                  /(?=.*[a-z])(?=.*[A-Z])/.test(formData.password) ? "bg-green-500" : "bg-gray-200"
                )} />
                <span className={/(?=.*[a-z])(?=.*[A-Z])/.test(formData.password) ? "text-green-600" : "text-muted-foreground"}>
                  Upper & lower case
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className={cn(
                  "h-1 w-full rounded-full",
                  /(?=.*\d)/.test(formData.password) ? "bg-green-500" : "bg-gray-200"
                )} />
                <span className={/(?=.*\d)/.test(formData.password) ? "text-green-600" : "text-muted-foreground"}>
                  Number
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className={cn(
                "bg-background border-border pr-10",
                touched.confirmPassword && validationErrors.confirmPassword ? "border-red-500 focus:border-red-500" :
                touched.confirmPassword && !validationErrors.confirmPassword && formData.confirmPassword ? "border-green-500 focus:border-green-500" :
                "focus:border-primary"
              )}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Eye className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>
          </div>
          {touched.confirmPassword && validationErrors.confirmPassword && (
            <p className="text-xs text-red-500 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {validationErrors.confirmPassword}
            </p>
          )}
          {touched.confirmPassword && !validationErrors.confirmPassword && formData.confirmPassword && (
            <p className="text-xs text-green-600 flex items-center gap-1">
              <CheckCircle className="h-3 w-3" />
              Passwords match
            </p>
          )}
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          className="w-full"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            `Join as ${selectedRole === "student" ? "Student" : "Teacher"}`
          )}
        </Button>

        {/* Terms */}
        <p className="text-xs text-muted-foreground text-center">
          By creating an account, you agree to our{" "}
          <Button variant="link" className="text-xs p-0 h-auto text-primary">
            Terms of Service
          </Button>{" "}
          and{" "}
          <Button variant="link" className="text-xs p-0 h-auto text-primary">
            Privacy Policy
          </Button>
        </p>
      </form>
    </div>
  )
}