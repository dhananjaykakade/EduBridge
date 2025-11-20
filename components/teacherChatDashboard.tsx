// components/TeacherChatDashboard.tsx
"use client"
import { useState, useEffect, useMemo, useCallback } from "react"
import { supabase } from "@/lib/supabaseClient"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MessageCircle, Users, Filter, Search, ArrowRight } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/contexts/AuthContext"
import { InlineEducationalLoader } from "@/components/ui/educational-loader"

interface ChatSession {
  id: string
  student_id: string
  student_name: string
  subject: string
  last_message: string
  last_message_time: string
  unread_count: number
  needs_attention: boolean
}

interface MessageWithSender {
  id: string
  sender_id: string
  receiver_id: string
  content: string
  subject: string
  created_at: string
  is_read: boolean
  is_from_ai: boolean
  verified?: boolean
  sender: {
    full_name: string
    anonymous_name: string
  }
}

export function TeacherChatDashboard() {
  const { user } = useAuth()
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([])
  const [filteredSessions, setFilteredSessions] = useState<ChatSession[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [subjectFilter, setSubjectFilter] = useState("all")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (user && user.role === 'teacher') {
      loadChatSessions()
      subscribeToMessages()
    }
  }, [user])

  // Memoize filtered sessions to avoid unnecessary recalculations
  const memoizedFilteredSessions = useMemo(() => {
    if (!searchTerm && subjectFilter === "all") {
      return chatSessions
    }
    
    let filtered = chatSessions
    
    if (searchTerm) {
      filtered = filtered.filter(session =>
        session.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.last_message.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    if (subjectFilter !== "all") {
      filtered = filtered.filter(session => session.subject === subjectFilter)
    }
    
    return filtered
  }, [chatSessions, searchTerm, subjectFilter])

  const loadChatSessions = useCallback(async () => {
    if (!user) return

    try {
      setIsLoading(true)
      // Get teacher's subjects
      const teacherSubjects = user.subjects
      
      // Optimized query: get messages without joins
      const { data: messages, error } = await supabase
        .from("messages")
        .select("id, sender_id, receiver_id, content, subject, created_at, is_read, is_from_ai, verified")
        .in("subject", teacherSubjects)
        .order("created_at", { ascending: false })
        .limit(100)

      if (error) {
        console.error("Error loading messages:", error)
        return
      }

      if (!messages || messages.length === 0) {
        console.log("No messages found")
        setChatSessions([])
        setFilteredSessions([])
        return
      }

      // Get unique sender IDs
      const senderIds = [...new Set(messages.map(m => m.sender_id).filter(Boolean))]
      
      // Fetch user names via API (bypasses RLS)
      const response = await fetch('/api/users/names', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userIds: senderIds })
      })
      
      const { users: sendersData } = await response.json()
      const sendersMap = new Map(sendersData?.map((s: any) => [s.id, s]) || [])

      // Group messages by student and subject
      const sessions: Record<string, ChatSession> = {}

      messages.forEach((msg) => {
        // Only show messages from students or to the teacher
        if ((msg.sender_id !== user.id && !msg.is_from_ai) || 
            (msg.receiver_id === user.id)) {
          const key = `${msg.sender_id}-${msg.subject}`
          const sender = sendersMap.get(msg.sender_id)
          
          // Role-based name display
          let studentName = 'Unknown'
          if (sender?.role === 'student') {
            studentName = sender.anonymous_name || 'Student'
          } else if (sender?.role === 'teacher') {
            studentName = sender.full_name || 'Teacher'
          }
          
          if (!sessions[key] || new Date(msg.created_at) > new Date(sessions[key].last_message_time)) {
            sessions[key] = {
              id: key,
              student_id: msg.sender_id,
              student_name: studentName,
              subject: msg.subject,
              last_message: msg.content,
              last_message_time: msg.created_at,
              unread_count: msg.receiver_id === user.id && !msg.is_read ? 1 : 0,
              needs_attention: msg.is_from_ai && msg.verified === undefined,
            }
          } else if (msg.receiver_id === user.id && !msg.is_read) {
            sessions[key].unread_count += 1
          }
        }
      })

      const sessionArray = Object.values(sessions)
      setChatSessions(sessionArray)
      setFilteredSessions(sessionArray)
    } catch (err) {
      console.error("Error loading chat sessions:", err)
    } finally {
      setIsLoading(false)
    }
  }, [user])

  const subscribeToMessages = () => {
    if (!user) return

    const channel = supabase
      .channel('teacher-dashboard-messages')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages'
        },
        () => {
          loadChatSessions() // Reload when messages change
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  const handleSearch = useCallback((term: string) => {
    setSearchTerm(term)
  }, [])

  const handleSubjectFilter = useCallback((subject: string) => {
    setSubjectFilter(subject)
  }, [])

  // Update filtered sessions when memoized result changes
  useEffect(() => {
    setFilteredSessions(memoizedFilteredSessions)
  }, [memoizedFilteredSessions])

  if (!user || user.role !== 'teacher') {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p>This dashboard is only available for teachers.</p>
        </CardContent>
      </Card>
    )
  }

  const teacherSubjects = user.subjects 

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Student Conversations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search chats..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-8"
              />
            </div>
            <div className="flex gap-2 items-center">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select
                value={subjectFilter}
                onChange={(e) => handleSubjectFilter(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Subjects</option>
                {teacherSubjects.map((subject: string) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isLoading ? (
            <InlineEducationalLoader message="Loading your conversations..." size="md" />
          ) : memoizedFilteredSessions.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              {chatSessions.length === 0 
                ? 'No conversations yet.' 
                : 'No conversations match your search.'}
            </div>
          ) : (
            <div className="space-y-4">
              {memoizedFilteredSessions.map((session) => (
                <Card key={session.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    <Link href={`/chat/${session.subject}?student=${session.student_id}`}>
                      <div className="p-4 hover:bg-muted/50 transition-colors cursor-pointer">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarFallback>
                                {session.student_name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{session.student_name}</span>
                                {session.unread_count > 0 && (
                                  <Badge variant="default">{session.unread_count}</Badge>
                                )}
                                {session.needs_attention && (
                                  <Badge variant="destructive">Needs Review</Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {session.subject}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div className="mt-3">
                          <p className="text-sm line-clamp-2">{session.last_message}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(session.last_message_time).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}