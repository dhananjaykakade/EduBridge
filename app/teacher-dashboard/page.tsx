"use client"

import { useAuth } from "@/contexts/AuthContext"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { Navbar } from "@/components/navbar"
import { MobileNav } from "@/components/mobile-nav"
import { TeacherStats } from "@/components/teacher-stats"
import { RecentQuestions } from "@/components/recent-questions"
import { TeacherActions } from "@/components/teacher-actions"
import { StudentEngagement } from "@/components/student-engagement"
import { RecentActivity } from "@/components/recent-activity"
import { ChatManagement } from "@/components/chat-management"
import { VerificationAlerts } from "@/components/verification-alerts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { CalendarDays, Clock, GraduationCap, Loader2, Users } from "lucide-react"
import { useTheme } from "@/contexts/ThemeContext"
import { TeacherChatDashboard } from "@/components/teacherChatDashboard"
import { FullScreenEducationalLoader } from "@/components/ui/educational-loader"

export default function TeacherDashboard() {
  const { user,loading } = useAuth()
  const { theme } = useTheme()
  const isDarkTheme = theme === "dark"


  const getBackgroundColor = () => {
    return isDarkTheme ? "dark" : "light"
  }


  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const getFirstName = (fullName: string) => {
    return fullName.split(" ")[0]
  }

  const getCurrentGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "Good morning"
    if (hour < 18) return "Good afternoon"
    return "Good evening"
  }

  const formatMemberSince = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long' 
    })
  }

if(loading){
  return <FullScreenEducationalLoader message="Loading your teacher dashboard..." />
}

  return (
    <ProtectedRoute requiredRole="teacher">
      <div className={`min-h-screen bg-background ${getBackgroundColor()} mt-20`}>
        <Navbar />

        <main className="container mx-auto px-4 py-6 pb-20 md:pb-6">
          {/* Enhanced Welcome Header */}
          <div className="mb-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16 border-2 border-accent/20">
                  <AvatarFallback className="bg-accent/10 text-accent text-lg font-bold">
                    {user ? getInitials(user.fullName) : "T"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-3xl font-heading font-bold text-foreground mb-1">
                    {getCurrentGreeting()}, {user ? getFirstName(user.fullName) : "Teacher"}!
                  </h1>
                  <p className="text-muted-foreground mb-2">
                    Here's what's happening with your students today.
                  </p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <CalendarDays className="h-4 w-4" />
                      <span>Member since {user ? formatMemberSince(user.createdAt) : "2024"}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{new Date().toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Teacher Info Card */}
              <Card className="min-w-[280px] hidden lg:block">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-accent" />
                    Teacher Profile
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {user?.fullName || "Teacher Name"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {user?.email || "teacher@example.com"}
                    </p>
                  </div>
                  
                  {user?.subjects && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-2">
                        Teaching Subjects:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {user.subjects?.map((subject, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {subject.trim()}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Account Status</span>
                      <Badge 
                        variant={user?.emailVerified ? "default" : "destructive"}
                        className="text-xs"
                      >
                        {user?.emailVerified ? "Verified" : "Unverified"}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* <VerificationAlerts /> */}

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left Column - Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Teacher Stats */}
              <TeacherStats  />

              <ChatManagement  />

              {/* Recent Questions */}
              {/* <RecentQuestions/> */}

              {/* Student Engagement */}
              <StudentEngagement  />
            </div>

            {/* Right Column - Sidebar */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <TeacherActions  />

              {/* Recent Activity */}
              <RecentActivity  />
              
              <TeacherChatDashboard/>

              {/* Mobile Teacher Info Card */}
              <Card className="lg:hidden">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="h-5 w-5 text-accent" />
                    Your Teaching Profile
                  </CardTitle>
                  <CardDescription>
                    Manage your subjects and profile information
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {user?.subjects && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">
                        Teaching Subjects:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {user.subjects.map((subject, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {subject.trim()}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-sm text-muted-foreground">Email Status</span>
                    <Badge 
                      variant={user?.emailVerified ? "default" : "destructive"}
                      className="text-xs"
                    >
                      {user?.emailVerified ? "Verified" : "Unverified"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>

        <MobileNav />
      </div>
    </ProtectedRoute>
  )
}