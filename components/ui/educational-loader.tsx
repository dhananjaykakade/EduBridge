"use client"
import { cn } from "@/lib/utils"

interface EducationalLoaderProps {
  size?: "sm" | "md" | "lg"
  message?: string
  className?: string
}

export function EducationalLoader({ 
  size = "md", 
  message = "Loading your learning experience...",
  className 
}: EducationalLoaderProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12", 
    lg: "w-16 h-16"
  }

  const textSizeClasses = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg"
  }

  return (
    <div className={cn("flex flex-col items-center justify-center space-y-4", className)}>
      {/* Animated Book Icon */}
      <div className="relative">
        <div className={cn(
          "relative border-2 border-primary/20 rounded-r-lg bg-background",
          sizeClasses[size]
        )}>
          {/* Book spine */}
          <div className="absolute -left-1 top-0 w-1 h-full bg-primary rounded-l-sm" />
          
          {/* Book pages with animation */}
          <div className="absolute inset-1 space-y-0.5">
            <div className="h-0.5 bg-primary/30 rounded animate-pulse" style={{ animationDelay: "0ms" }} />
            <div className="h-0.5 bg-primary/40 rounded animate-pulse" style={{ animationDelay: "200ms" }} />
            <div className="h-0.5 bg-primary/50 rounded animate-pulse" style={{ animationDelay: "400ms" }} />
            <div className="h-0.5 bg-primary/60 rounded animate-pulse" style={{ animationDelay: "600ms" }} />
          </div>

          {/* Floating knowledge particles */}
          <div className="absolute -top-2 -right-2 w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
          <div className="absolute -top-1 -right-4 w-1.5 h-1.5 bg-secondary/60 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
          <div className="absolute -top-3 -right-1 w-1 h-1 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: "600ms" }} />
        </div>

        {/* Rotating knowledge circle */}
        <div className="absolute -inset-2 border-2 border-dashed border-primary/20 rounded-full animate-spin" style={{ animationDuration: "3s" }} />
      </div>

      {/* Loading message */}
      <div className="text-center space-y-1">
        <p className={cn(
          "font-medium text-foreground animate-pulse",
          textSizeClasses[size]
        )}>
          {message}
        </p>
        
        {/* Animated dots */}
        <div className="flex justify-center space-x-1">
          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
        </div>
      </div>
    </div>
  )
}

// Full screen loader variant
export function FullScreenEducationalLoader({ 
  message = "Preparing your educational dashboard..." 
}: { message?: string }) {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-background border border-border rounded-lg p-8 shadow-lg">
        <EducationalLoader size="lg" message={message} />
      </div>
    </div>
  )
}

// Inline loader for components
export function InlineEducationalLoader({ 
  message = "Loading...",
  size = "sm" 
}: { message?: string; size?: "sm" | "md" }) {
  return (
    <div className="flex items-center justify-center py-8">
      <EducationalLoader size={size} message={message} />
    </div>
  )
}
