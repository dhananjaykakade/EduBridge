"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageCircle, Clock, Bot, CheckCircle } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/contexts/AuthContext"
import { InlineEducationalLoader } from "@/components/ui/educational-loader"

interface StudentStatsData {
  questionsAsked: number
  aiResponses: number
  verifiedAnswers: number
  studyTime: string
}

export function StudentStats() {
  const { user } = useAuth()
  const [stats, setStats] = useState<StudentStatsData>({
    questionsAsked: 0,
    aiResponses: 0,
    verifiedAnswers: 0,
    studyTime: "0h"
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (user && user.role === 'student') {
      loadStudentStats()
    }
  }, [user])

  const loadStudentStats = async () => {
    if (!user) return

    try {
      setIsLoading(true)

      // Get questions asked by student
      const { data: studentMessages } = await supabase
        .from('messages')
        .select('id, created_at')
        .eq('sender_id', user.id)
        .eq('is_from_ai', false)

      // Get AI responses to student
      const { data: aiResponses } = await supabase
        .from('messages')
        .select('id')
        .eq('receiver_id', user.id)
        .eq('is_from_ai', true)

      // Get verified AI answers
      const { data: verifiedMessages } = await supabase
        .from('messages')
        .select('id')
        .eq('receiver_id', user.id)
        .eq('is_from_ai', true)
        .eq('verified', true)

      // Calculate study time (rough estimate based on message activity)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const todayMessages = studentMessages?.filter(m => 
        new Date(m.created_at) >= today
      ) || []
      
      // Estimate 5 minutes per message interaction
      const studyMinutes = todayMessages.length * 5
      const studyHours = studyMinutes >= 60 ? 
        `${Math.floor(studyMinutes / 60)}.${Math.round((studyMinutes % 60) / 6)}h` : 
        `${studyMinutes}m`

      setStats({
        questionsAsked: studentMessages?.length || 0,
        aiResponses: aiResponses?.length || 0,
        verifiedAnswers: verifiedMessages?.length || 0,
        studyTime: studyHours
      })
    } catch (error) {
      console.error('Error loading student stats:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const statsDisplay = [
    {
      title: "Questions Asked",
      value: isLoading ? "..." : stats.questionsAsked.toString(),
      change: "Total questions",
      icon: MessageCircle,
      color: "text-primary",
    },
    {
      title: "AI Responses",
      value: isLoading ? "..." : stats.aiResponses.toString(),
      change: "Received answers",
      icon: Bot,
      color: "text-blue-500",
    },
    {
      title: "Verified Answers",
      value: isLoading ? "..." : stats.verifiedAnswers.toString(),
      change: "Teacher approved",
      icon: CheckCircle,
      color: "text-green-500",
    },
    {
      title: "Study Time",
      value: isLoading ? "..." : stats.studyTime,
      change: "Today's activity",
      icon: Clock,
      color: "text-purple-500",
    },
  ]

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-heading">Your Learning Stats</CardTitle>
        </CardHeader>
        <CardContent>
          <InlineEducationalLoader message="Loading your learning statistics..." size="sm" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-heading">Your Learning Stats</CardTitle>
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
