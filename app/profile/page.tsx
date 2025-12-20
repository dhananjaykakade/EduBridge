"use client"

import { useAuth } from "@/contexts/AuthContext"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { Navbar } from "@/components/navbar"
import { ProfileHeader } from "@/components/profile-header"
import { ProfileStats } from "@/components/profile-stats"
import { ProfileSettings } from "@/components/profile-settings"
import { MobileNav } from "@/components/mobile-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { 
  ArrowLeft, 
  CalendarDays, 
  Mail, 
  User, 
  GraduationCap, 
  BookOpen,
  Shield,
  Settings,
  Edit3
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"

interface UserStats {
  // Teacher stats
  studentsConnected?: number
  notesUploaded?: number
  doubtsAnswered?: number
  // Student stats  
  doubtsAsked?: number
  flashcardsReviewed?: number
  notesAccessed?: number
}

export default function ProfilePage() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [userStats, setUserStats] = useState<UserStats>({})
  const [isLoading, setIsLoading] = useState(true)

  // Fetch user statistics
  useEffect(() => {
    const fetchUserStats = async () => {
      if (!user) return

      try {
        const response = await fetch(`/api/users/${user.id}/stats`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
          }
        })

        if (response.ok) {
          const stats = await response.json()
          setUserStats(stats)
        } else {
          // Fallback to mock stats if API fails
          setUserStats(
            user.role === "teacher" 
              ? {
                  studentsConnected: 0,
                  notesUploaded: 0,
                  doubtsAnswered: 0
                }
              : {
                  doubtsAsked: 0,
                  flashcardsReviewed: 0,
                  notesAccessed: 0
                }
          )
        }
      } catch (error) {
        console.error('Error fetching user stats:', error)
        // Set default stats on error
        setUserStats(
          user.role === "teacher" 
            ? {
                studentsConnected: 0,
                notesUploaded: 0,
                doubtsAnswered: 0
              }
            : {
                doubtsAsked: 0,
                flashcardsReviewed: 0,
                notesAccessed: 0
              }
        )
      } finally {
        setIsLoading(false)
      }
    }

    if (user) {
      fetchUserStats()
    }
  }, [user])

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long',
      day: 'numeric'
    })
  }

  const handleGoBack = () => {
    const dashboardPath = user?.role === 'student' ? '/student/dashboard' : '/teacher/dashboard'
    router.push(dashboardPath)
  }

  // Create user object compatible with existing components
  const compatibleUser = user ? {
    id: user.id,
    name: user.fullName,
    nickname: user.role === 'student' ? user.anonymousName : undefined,
    email: user.email,
    role: user.role,
    avatar: undefined, // We'll use initials instead
    subjects: user.subjects.map(s => s.trim()),
    joinedDate: user.createdAt,
    stats: userStats,
    emailVerified: user.emailVerified,
    isActive: user.isActive
  } : null

  if (!isAuthenticated || !user) {
    return null // ProtectedRoute will handle redirect
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <Navbar />
        
        <div className="max-w-4xl mx-auto p-4 pt-8">
          {/* Back Navigation */}
          <div className="mb-6">
            <Button 
              variant="ghost" 
              onClick={handleGoBack}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>

          {/* Profile Header Section */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-4">
                  <Avatar className="h-20 w-20 border-2 border-primary/20">
                    <AvatarFallback className={`text-xl font-bold ${
                      user.role === 'student' 
                        ? "bg-primary/10 text-primary" 
                        : "bg-accent/10 text-accent"
                    }`}>
                      {getInitials(user.fullName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h1 className="text-2xl font-bold text-foreground">
                        {user.fullName}
                      </h1>
                      <Badge 
                        variant={user.role === 'student' ? "default" : "secondary"}
                        className="capitalize"
                      >
                        {user.role}
                      </Badge>
                      {user.emailVerified && (
                        <Badge variant="outline" className="text-green-600 border-green-200">
                          <Shield className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                    </div>
                    
                    {user.role === 'student' && user.anonymousName && (
                      <p className="text-muted-foreground mb-2">
                        Known as: <span className="font-medium">{user.anonymousName}</span>
                      </p>
                    )}
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        <span>{user.email}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <CalendarDays className="h-4 w-4" />
                        <span>Joined {formatDate(user.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <Button variant="outline" onClick={() => router.push('/settings')}>
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Button>
              </div>
            </CardHeader>
            
            {user.subjects && (
              <CardContent>
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">
                    {user.role === 'student' ? 'Studying:' : 'Teaching:'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {user.subjects.map((subject, index) => (
                    <Badge key={index} variant="outline" className="text-sm">
                      {subject.trim()}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            )}
          </Card>

          {/* Statistics Section */}
          {!isLoading && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  Your Statistics
                </CardTitle>
                <CardDescription>
                  {user.role === 'student' 
                    ? 'Your learning progress and activity'
                    : 'Your teaching impact and contributions'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {user.role === 'teacher' ? (
                    <>
                      <div className="text-center p-4 bg-muted/50 rounded-lg">
                        <div className="text-2xl font-bold text-accent">
                          {userStats.studentsConnected || 0}
                        </div>
                        <div className="text-sm text-muted-foreground">Students Connected</div>
                      </div>
                      <div className="text-center p-4 bg-muted/50 rounded-lg">
                        <div className="text-2xl font-bold text-accent">
                          {userStats.doubtsAnswered || 0}
                        </div>
                        <div className="text-sm text-muted-foreground">Doubts Answered</div>
                      </div>
                      <div className="text-center p-4 bg-muted/50 rounded-lg">
                        <div className="text-2xl font-bold text-accent">
                          {userStats.notesUploaded || 0}
                        </div>
                        <div className="text-sm text-muted-foreground">Notes Uploaded</div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-center p-4 bg-muted/50 rounded-lg">
                        <div className="text-2xl font-bold text-primary">
                          {userStats.doubtsAsked || 0}
                        </div>
                        <div className="text-sm text-muted-foreground">Doubts Asked</div>
                      </div>
                      <div className="text-center p-4 bg-muted/50 rounded-lg">
                        <div className="text-2xl font-bold text-primary">
                          {userStats.flashcardsReviewed || 0}
                        </div>
                        <div className="text-sm text-muted-foreground">Flashcards Reviewed</div>
                      </div>
                      <div className="text-center p-4 bg-muted/50 rounded-lg">
                        <div className="text-2xl font-bold text-primary">
                          {userStats.notesAccessed || 0}
                        </div>
                        <div className="text-sm text-muted-foreground">Notes Accessed</div>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Use existing components if they exist */}
          {compatibleUser && (
            <>
              {typeof ProfileHeader !== 'undefined' && <ProfileHeader user={compatibleUser} />}
              {typeof ProfileStats !== 'undefined' && <ProfileStats user={compatibleUser} />}
              {typeof ProfileSettings !== 'undefined' && <ProfileSettings user={compatibleUser} />}
            </>
          )}
        </div>
        
        <MobileNav />
      </div>
    </ProtectedRoute>
  )
}