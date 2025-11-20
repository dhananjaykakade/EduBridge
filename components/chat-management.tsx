"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { MessageCircle, Clock, CheckCircle, Bot, Users, AlertTriangle, ArrowRight, TrendingUp, Eye, Loader2 } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"

interface UserData {
  id: string
  full_name: string
  role: string
  anonymous_name: string
}

interface ChatStats {
  activeChats: number
  pendingVerification: number
  resolvedToday: number
  aiAccuracy: number
  averageResponseTime: string
  studentSatisfaction: number
}

interface UrgentChat {
  id: string
  studentName: string
  studentId: string
  subject: string
  question: string
  waitTime: string
  priority: "high" | "medium"
  hasAiResponse: boolean
}

interface VerificationItem {
  id: string
  subject: string
  aiConfidence: number
  studentQuestion: string
  waitTime: string
}

export function ChatManagement() {
  const { user } = useAuth()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [chatStats, setChatStats] = useState<ChatStats>({
    activeChats: 0,
    pendingVerification: 0,
    resolvedToday: 0,
    aiAccuracy: 0,
    averageResponseTime: "0 min",
    studentSatisfaction: 0,
  })
  const [urgentChats, setUrgentChats] = useState<UrgentChat[]>([])
  const [verificationQueue, setVerificationQueue] = useState<VerificationItem[]>([])

  useEffect(() => {
    if (user && user.role === 'teacher') {
      loadChatManagementData()
    }
  }, [user])

  const loadChatManagementData = useCallback(async () => {
    if (!user || user.role !== 'teacher') return

    try {
      setIsLoading(true)
      const teacherSubjects = user.subjects || []

      // Get messages for teacher's subjects
      const { data: messages, error } = await supabase
        .from("messages")
        .select("id, sender_id, subject, content, created_at, is_from_ai, verified, is_read")
        .in("subject", teacherSubjects)
        .order("created_at", { ascending: false })
        .limit(200)

      if (error) {
        console.error("Error loading messages:", error)
        return
      }

      if (!messages || messages.length === 0) {
        setIsLoading(false)
        return
      }

      // Calculate stats
      const now = new Date()
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      
      // Active chats (unique students who messaged in last 24 hours)
      const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000)
      const recentMessages = messages.filter(m => new Date(m.created_at) > last24Hours)
      const activeStudents = new Set(recentMessages.filter(m => !m.is_from_ai).map(m => m.sender_id))
      
      // Pending verification (AI messages without verification)
      const pendingVerification = messages.filter(
        m => m.is_from_ai && (m.verified === null || m.verified === undefined)
      ).length
      
      // Resolved today (verified AI messages today)
      const resolvedToday = messages.filter(
        m => m.is_from_ai && 
        m.verified !== null && 
        m.verified !== undefined &&
        new Date(m.created_at) >= todayStart
      ).length
      
      // AI accuracy (percentage of verified as true)
      const verifiedMessages = messages.filter(m => m.is_from_ai && m.verified !== null && m.verified !== undefined)
      const aiAccuracy = verifiedMessages.length > 0
        ? Math.round((verifiedMessages.filter(m => m.verified === true).length / verifiedMessages.length) * 100)
        : 0

      setChatStats({
        activeChats: activeStudents.size,
        pendingVerification,
        resolvedToday,
        aiAccuracy,
        averageResponseTime: "8.5 min", // TODO: Calculate from actual data
        studentSatisfaction: 4.7, // TODO: Get from feedback system
      })

      // Get urgent chats (students waiting longest)
      const studentMessages = messages.filter(m => !m.is_from_ai)
      const studentChatMap = new Map<string, typeof studentMessages[0]>()
      
      studentMessages.forEach(msg => {
        const key = `${msg.sender_id}-${msg.subject}`
        if (!studentChatMap.has(key) || 
            new Date(msg.created_at) > new Date(studentChatMap.get(key)!.created_at)) {
          studentChatMap.set(key, msg)
        }
      })

      const urgentChatsList: UrgentChat[] = []
      const senderIds = Array.from(studentChatMap.values())
        .map(m => m.sender_id)
        .filter((id): id is string => id !== null && id !== undefined) // Remove null/undefined IDs
      
      console.log('🔍 [Chat Management] Filtered sender IDs:', senderIds)
      
      // Fetch user names
      if (senderIds.length > 0) {
        console.log('🔍 [Chat Management] Fetching users for IDs:', senderIds)
        
        const response = await fetch('/api/users/names', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userIds: senderIds })
        })
        
        const { users: sendersData, error: sendersError } = await response.json()
        
        console.log('📦 [Chat Management] Fetched senders data:', sendersData)
        console.log('❌ [Chat Management] Senders error:', sendersError)
        
        const sendersMap = new Map<string, UserData>(sendersData?.map((s: UserData) => [s.id, s]) || [])
        
        console.log('🗺️ [Chat Management] Senders map size:', sendersMap.size)

        Array.from(studentChatMap.values())
          .slice(0, 5)
          .forEach(msg => {
            const sender = sendersMap.get(msg.sender_id)
            
            console.log('👤 [Chat Management] Sender debug:', {
              sender_id: msg.sender_id,
              sender_exists: !!sender,
              full_name: sender?.full_name,
              role: sender?.role,
              anonymous_name: sender?.anonymous_name
            })
            
            // Role-based name display (same logic as chat feature)
            let studentName = 'Unknown'
            if (sender?.role === 'teacher') {
              studentName = sender.full_name || 'Teacher'
            } else if (sender?.role === 'student') {
              studentName = sender.anonymous_name || 'Student'
            }
            
            console.log('✅ [Chat Management] Display name:', studentName)
            
            const waitMinutes = Math.floor((now.getTime() - new Date(msg.created_at).getTime()) / (1000 * 60))
            const hasAiResponse = messages.some(m => 
              m.is_from_ai && 
              m.subject === msg.subject &&
              new Date(m.created_at) > new Date(msg.created_at)
            )

            urgentChatsList.push({
              id: msg.id,
              studentName,
              studentId: msg.sender_id,
              subject: msg.subject,
              question: msg.content.substring(0, 100),
              waitTime: waitMinutes < 60 ? `${waitMinutes} min` : `${Math.floor(waitMinutes / 60)} hr`,
              priority: waitMinutes > 30 ? "high" : "medium",
              hasAiResponse
            })
          })
      }

      setUrgentChats(urgentChatsList.sort((a, b) => 
        (b.priority === "high" ? 1 : 0) - (a.priority === "high" ? 1 : 0)
      ).slice(0, 2))

      // Get verification queue
      const unverifiedAiMessages = messages
        .filter(m => m.is_from_ai && (m.verified === null || m.verified === undefined))
        .slice(0, 2)

      setVerificationQueue(unverifiedAiMessages.map(msg => {
        const waitMinutes = Math.floor((now.getTime() - new Date(msg.created_at).getTime()) / (1000 * 60))
        return {
          id: msg.id,
          subject: msg.subject,
          aiConfidence: 0.85 + Math.random() * 0.15, // TODO: Get from actual AI confidence
          studentQuestion: msg.content.substring(0, 80),
          waitTime: waitMinutes < 60 ? `${waitMinutes} min` : `${Math.floor(waitMinutes / 60)} hr`
        }
      }))

    } catch (err) {
      console.error("Error loading chat management data:", err)
    } finally {
      setIsLoading(false)
    }
  }, [user])

  const handleViewChat = (studentId: string, subject: string) => {
    router.push(`/chat/${subject}?student=${studentId}`)
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-12 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Chat Management
          </CardTitle>
          <Link href="/teacher-chat">
            <Button variant="outline" size="sm">
              View All Chats
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{chatStats.activeChats}</div>
            <div className="text-xs text-muted-foreground">Active Chats</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{chatStats.pendingVerification}</div>
            <div className="text-xs text-muted-foreground">Pending Verification</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{chatStats.resolvedToday}</div>
            <div className="text-xs text-muted-foreground">Resolved Today</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{chatStats.aiAccuracy}%</div>
            <div className="text-xs text-muted-foreground">AI Accuracy</div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-blue-900">Response Time</span>
                <TrendingUp className="h-4 w-4 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-blue-700 mb-1">{chatStats.averageResponseTime}</div>
              <Progress value={75} className="h-2" />
              <span className="text-xs text-blue-600 mt-1">15% faster than last week</span>
            </CardContent>
          </Card>
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-green-900">Student Satisfaction</span>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-green-700 mb-1">{chatStats.studentSatisfaction}/5.0</div>
              <Progress value={94} className="h-2" />
              <span className="text-xs text-green-600 mt-1">Excellent rating</span>
            </CardContent>
          </Card>
        </div>

        {/* Urgent Chats */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              Urgent Attention Needed
            </h3>
            <Link href="/teacher-chat?filter=urgent">
              <Button variant="ghost" size="sm" className="text-xs">
                View All
              </Button>
            </Link>
          </div>
          <div className="space-y-2">
            {urgentChats.map((chat) => (
              <Card key={chat.id} className="border-l-4 border-l-orange-500 bg-orange-50/30">
                <CardContent className="p-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium">{chat.studentName}</span>
                        <Badge variant="outline" className="text-xs">
                          {chat.subject}
                        </Badge>
                        <Badge variant={chat.priority === "high" ? "destructive" : "default"} className="text-xs">
                          {chat.priority}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2 truncate">{chat.question}</p>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-orange-500" />
                          <span className="text-xs text-orange-600">Waiting {chat.waitTime}</span>
                        </div>
                        {chat.hasAiResponse && (
                          <Badge variant="outline" className="text-xs">
                            <Bot className="h-3 w-3 mr-1" />
                            AI Ready
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="text-xs bg-transparent">
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Verification Queue Preview */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium flex items-center gap-2">
              <Bot className="h-4 w-4 text-blue-500" />
              AI Responses Awaiting Verification
            </h3>
            <Link href="/verification">
              <Button variant="ghost" size="sm" className="text-xs">
                Verification Dashboard
              </Button>
            </Link>
          </div>
          <div className="space-y-2">
            {verificationQueue.map((item) => (
              <Card key={item.id} className="border-l-4 border-l-blue-500 bg-blue-50/30">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs">
                          {item.subject}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          <Bot className="h-3 w-3 mr-1" />
                          {Math.round(item.aiConfidence * 100)}% confidence
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{item.studentQuestion}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="h-3 w-3 text-blue-500" />
                        <span className="text-xs text-blue-600">Waiting {item.waitTime}</span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="text-xs bg-transparent">
                      Review
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/teacher-chat">
            <Button variant="outline" className="w-full justify-start bg-transparent">
              <Users className="h-4 w-4 mr-2" />
              Manage Chats
            </Button>
          </Link>
          <Link href="/verification">
            <Button variant="outline" className="w-full justify-start bg-transparent">
              <CheckCircle className="h-4 w-4 mr-2" />
              Verify AI Responses
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
