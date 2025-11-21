"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, MessageCircle, FileText, Brain, User, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

export function MobileNav() {
  const pathname = usePathname()

  const isAuthenticated = true // This would be dynamic based on actual auth state
  const userRole = "student" // This would come from user data: "student" | "teacher"

  const navItems = [
    {
      name: "Home",
      href: userRole === "student" ? "/student-dashboard" : "/teacher-dashboard",
      icon: Home,
    },
    { name: "Feed", href: "/feed", icon: Sparkles },
    { name: "Chat", href: "/chat", icon: MessageCircle },
    { name: "Notes", href: "/notes", icon: FileText },
    { name: "Flashcards", href: "/flashcards", icon: Brain },
    { name: "Profile", href: "/profile", icon: User },
  ]

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border md:hidden">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive =
            pathname === item.href ||
            (item.name === "Home" && (pathname === "/student-dashboard" || pathname === "/teacher-dashboard"))

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-colors duration-200",
                isActive ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-medium">{item.name}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
