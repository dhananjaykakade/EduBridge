"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Menu, X, GraduationCap, User, Settings, LogOut, Loader2, Upload } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { EducationalLoader } from "@/components/ui/educational-loader"

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const { user, isAuthenticated, logout, loading } = useAuth()
  const router = useRouter()

  const navItems = isAuthenticated && user
    ? [
        { 
          name: "Dashboard", 
          href: user.role === "student" ? "/student-dashboard" : "/teacher-dashboard" 
        },
        ...(user.role === "student" ? [{ name: "Feed", href: "/feed" }] : []),
        { name: "Chat", href: "/chat" },
        { name: "Notes", href: "/upload-notes" },
        { name: "Flashcards", href: "/flashcards" },
        ...(user.role === "teacher" ? [
          { name: "Students", href: "/teacher/students" },
          { name: "Classes", href: "/teacher/classes" }
        ] : [])
      ]
    : [
        { name: "Home", href: "/" },
        { name: "Features", href: "#features" },
        { name: "About", href: "#about" },
        { name: "Contact", href: "#contact" },
      ]

  const handleLogout = async () => {
    try {
      await logout()
      router.push("/")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const displayName = user?.role === "student" 
    ? user.anonymousName || "Student" 
    : user?.fullName || "Teacher"

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href={
              isAuthenticated && user
                ? user.role === "student" 
                  ? "/student-dashboard" 
                  : "/teacher-dashboard"
                : "/"
            }
            className="flex items-center space-x-2"
          >
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="font-heading font-bold text-xl">EduBridge</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-foreground hover:text-primary transition-colors duration-200 font-medium"
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* Desktop CTA Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {loading ? (
              <EducationalLoader size="sm" message="Loading..." className="scale-75" />
            ) : isAuthenticated && user ? (
              <div className="flex items-center space-x-3">
                {/* Role Badge */}
                <Badge 
                  variant={user.role === "student" ? "default" : "secondary"}
                  className="hidden sm:inline-flex"
                >
                  {user.role === "student" ? "Student" : "Teacher"}
                </Badge>

                {/* User Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className={`text-xs font-semibold ${
                          user.role === "student" 
                            ? "bg-primary/10 text-primary" 
                            : "bg-accent/10 text-accent"
                        }`}>
                          {getInitials(displayName)}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-2">
                        <p className="text-sm font-medium leading-none">
                          {displayName}
                        </p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user.email}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant={user.role === "student" ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {user.role === "student" ? "Student" : "Teacher"}
                          </Badge>
                          {user.subjects && (
                            <p className="text-xs text-muted-foreground">
                              {user.subjects.slice(0, 2).join(", ")}
                              {user.subjects.length > 2 && "..."}
                            </p>
                          )}
                        </div>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/profile" className="cursor-pointer">
                        <User className="mr-2 h-4 w-4" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    {user.role === "student" && (
                      <DropdownMenuItem asChild>
                        <Link href="/upload-notes" className="cursor-pointer">
                          <Upload className="mr-2 h-4 w-4" />
                          Upload Notes
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild>
                      <Link href="/settings" className="cursor-pointer">
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={handleLogout}
                      className="cursor-pointer text-red-600 focus:text-red-600"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Get Started</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-card border-t border-border">
              {/* Mobile User Info */}
              {isAuthenticated && user && (
                <div className="px-3 py-2 mb-2 bg-muted/50 rounded-md">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className={`text-xs font-semibold ${
                        user.role === "student" 
                          ? "bg-primary/10 text-primary" 
                          : "bg-accent/10 text-accent"
                      }`}>
                        {getInitials(displayName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{displayName}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge 
                          variant={user.role === "student" ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {user.role === "student" ? "Student" : "Teacher"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Mobile Navigation Links */}
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="block px-3 py-2 text-foreground hover:text-primary hover:bg-muted/50 rounded-md transition-colors duration-200 font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  {item.name}
                </Link>
              ))}

              {/* Mobile CTA Buttons */}
              <div className="flex flex-col space-y-2 px-3 pt-4 border-t border-border">
                {loading ? (
                  <div className="flex items-center justify-center py-2">
                    <EducationalLoader size="sm" message="Loading..." className="scale-75" />
                  </div>
                ) : isAuthenticated && user ? (
                  <>
                    <Button variant="ghost" asChild className="justify-start">
                      <Link href="/profile" onClick={() => setIsOpen(false)}>
                        <User className="mr-2 h-4 w-4" />
                        Profile
                      </Link>
                    </Button>
                    {user.role === "student" && (
                      <Button variant="ghost" asChild className="justify-start">
                        <Link href="/upload-notes" onClick={() => setIsOpen(false)}>
                          <Upload className="mr-2 h-4 w-4" />
                          Upload Notes
                        </Link>
                      </Button>
                    )}
                    <Button variant="ghost" asChild className="justify-start">
                      <Link href="/settings" onClick={() => setIsOpen(false)}>
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                      </Link>
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        handleLogout()
                        setIsOpen(false)
                      }}
                      className="justify-start text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="ghost" asChild>
                      <Link href="/login" onClick={() => setIsOpen(false)}>
                        Login
                      </Link>
                    </Button>
                    <Button asChild>
                      <Link href="/register" onClick={() => setIsOpen(false)}>
                        Get Started
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}