"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, MessageCircle, FileText, TrendingUp } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/contexts/AuthContext"
import { InlineEducationalLoader } from "@/components/ui/educational-loader"

interface TeacherStatsData {
  studentsConnected: number
  questionsAnswered: number
  notesUploaded: number
  engagementRate: number
}

export function TeacherStats() {
  const { user } = useAuth()
  const [stats, setStats] = useState<TeacherStatsData>({
    studentsConnected: 0,
    questionsAnswered: 0,
    notesUploaded: 0,
    engagementRate: 0
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (user && user.role === 'teacher') {
      loadTeacherStats()
    }
  }, [user])

  const loadTeacherStats = async () => {
    if (!user) return

    try {
      setIsLoading(true)
      const teacherSubjects = user.subjects

      // Get unique students who messaged in teacher's subjects
      const { data: uniqueStudents } = await supabase
        .from('messages')
        .select('sender_id')
        .in('subject', teacherSubjects)
        .neq('is_from_ai', true)
        .neq('sender_id', user.id)

      // Get questions answered (messages from teacher)
      const { data: teacherMessages } = await supabase
        .from('messages')
        .select('id')
        .eq('sender_id', user.id)
        .in('subject', teacherSubjects)

      // Get notes uploaded by teacher
      const { data: notes } = await supabase
        .from('notes')
        .select('id')
        .eq('uploaded_by', user.id)

      // Calculate engagement rate (verified messages / total AI messages)
      const { data: aiMessages } = await supabase
        .from('messages')
        .select('verified')
        .eq('is_from_ai', true)
        .in('subject', teacherSubjects)

      const uniqueStudentCount = new Set(uniqueStudents?.map(m => m.sender_id)).size
      const questionsCount = teacherMessages?.length || 0
      const notesCount = notes?.length || 0
      const verifiedCount = aiMessages?.filter(m => m.verified === true).length || 0
      const totalAiMessages = aiMessages?.length || 0
      const engagementRate = totalAiMessages > 0 ? Math.round((verifiedCount / totalAiMessages) * 100) : 0

      setStats({
        studentsConnected: uniqueStudentCount,
        questionsAnswered: questionsCount,
        notesUploaded: notesCount,
        engagementRate
      })
    } catch (error) {
      console.error('Error loading teacher stats:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const statsDisplay = [
    {
      title: "Students Connected",
      value: isLoading ? "..." : stats.studentsConnected.toString(),
      change: "Active learners",
      icon: Users,
      color: "text-accent",
    },
    {
      title: "Questions Answered",
      value: isLoading ? "..." : stats.questionsAnswered.toString(),
      change: "Your responses",
      icon: MessageCircle,
      color: "text-primary",
    },
    {
      title: "Notes Uploaded",
      value: isLoading ? "..." : stats.notesUploaded.toString(),
      change: "Learning materials",
      icon: FileText,
      color: "text-green-500",
    },
    {
      title: "Engagement Rate",
      value: isLoading ? "..." : `${stats.engagementRate}%`,
      change: "AI verification rate",
      icon: TrendingUp,
      color: "text-blue-500",
    },
  ]

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-heading">Teaching Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <InlineEducationalLoader message="Loading your teaching statistics..." size="sm" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-heading">Teaching Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statsDisplay.map((stat, index) => {
            const Icon = stat.icon
            return (
              <div key={index} className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm font-medium text-foreground">{stat.title}</div>
                <div className="text-xs text-muted-foreground">{stat.change}</div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
