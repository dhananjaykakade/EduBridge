"use client"
import { Navbar } from "@/components/navbar"
import { MobileNav } from "@/components/mobile-nav"
import { StudentStats } from "@/components/student-stats"
import { MyQuestions } from "@/components/my-questions"
import { StudentActions } from "@/components/student-actions"
import { StudyProgress } from "@/components/study-progress"
import { RecommendedContent } from "@/components/recommended-content"
import { StudentActivity } from "@/components/student-activity"
import { OptimizedRecentChats } from "@/components/optimized-recent-chats"
import { ChatNotifications } from "@/components/chat-notifications"
import { useAuth } from "@/contexts/AuthContext"
import { FullScreenEducationalLoader } from "@/components/ui/educational-loader"


export default function StudentDashboard() {
  const { user } = useAuth()

  if (!user) {
    return <FullScreenEducationalLoader message="Loading your student dashboard..." />
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-6 pb-20 md:pb-6">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold text-foreground mb-2">
            Welcome back, {user.anonymousName}!
          </h1>
          <p className="text-muted-foreground">Ready to continue your learning journey today?</p>
        </div>

        {/* <ChatNotifications /> */}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Student Stats */}
            <StudentStats />

            <OptimizedRecentChats />

            {/* My Questions */}
            <MyQuestions />

            {/* Study Progress */}
            <StudyProgress />
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <StudentActions />

            {/* Recommended Content */}
            <RecommendedContent />

            {/* Recent Activity */}
            <StudentActivity />
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  )
}
