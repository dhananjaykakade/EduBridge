"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Bot, Users, Clock, CheckCircle, ArrowRight } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/contexts/AuthContext"

interface RecentChat {
  id: string
  subject: string
  type: "mentor" | "ai"
  lastMessage: string
  timestamp: string
  status: "active" | "waiting" | "resolved"
  unread: boolean
  verified: boolean
  responseCount: number
  studentName?: string
}

interface MessageWithSender {
  id: string
  subject: string
  content: string
  created_at: string
  is_from_ai: boolean
  verified?: boolean
  sender_id: string
  receiver_id: string
  sender?: {
    full_name: string
    anonymous_name: string
  }
}

export function OptimizedRecentChats() {
  const { user } = useAuth()
  const [recentChats, setRecentChats] = useState<RecentChat[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadRecentChats()
    }
  }, [user])

  const loadRecentChats = async () => {
    if (!user) return

    try {
      setIsLoading(true)
      
      // Get recent conversations based on user role
      const query = user.role === 'teacher' 
        ? supabase
            .from("messages")
            .select(`
              id,
              subject,
              content,
              created_at,
              is_from_ai,
              verified,
              sender_id,
              receiver_id,
              sender:users!sender_id(full_name, anonymous_name)
            `)
            .in("subject", user.subjects)
            .order("created_at", { ascending: false })
            .limit(20)
        : supabase
            .from("messages")
            .select(`
              id,
              subject,
              content,
              created_at,
              is_from_ai,
              verified,
              sender_id,
              receiver_id,
              sender:users!sender_id(full_name, anonymous_name)
            `)
            .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
            .order("created_at", { ascending: false })
            .limit(20)

      const { data: messages, error } = await query as { data: MessageWithSender[] | null, error: any }

      if (!messages) {
        console.log("No messages found")
        return
      }

      // Group messages by subject and process
      const chatMap = new Map<string, RecentChat>()
      
      messages.forEach((msg) => {
        const key = msg.subject
        const isFromTeacher = !msg.is_from_ai && msg.sender_id !== user.id
        const isToUser = msg.receiver_id === user.id
        
        if (!chatMap.has(key) || new Date(msg.created_at) > new Date(chatMap.get(key)!.timestamp)) {
          const type = msg.is_from_ai ? "ai" : "mentor"
          const status = msg.verified === true ? "resolved" : 
                       msg.verified === false ? "waiting" : "active"
          
          chatMap.set(key, {
            id: `chat-${key}`,
            subject: key,
            type,
            lastMessage: msg.content.substring(0, 100) + (msg.content.length > 100 ? "..." : ""),
            timestamp: new Date(msg.created_at).toLocaleString(),
            status,
            unread: isToUser && !msg.verified,
            verified: msg.verified === true,
            responseCount: 1,
            studentName: user.role === 'teacher' && msg.sender ? 
            (msg.sender?.full_name || msg.sender?.anonymous_name || 'Student') : 
            undefined
          })
        }
      })

      setRecentChats(Array.from(chatMap.values()).slice(0, 3))
    } catch (error) {
      console.error("Error loading recent chats:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "text-green-600 border-green-600"
      case "waiting":
        return "text-yellow-600 border-yellow-600"
      case "resolved":
        return "text-blue-600 border-blue-600"
      default:
        return "text-gray-600 border-gray-600"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <MessageCircle className="h-3 w-3" />
      case "waiting":
        return <Clock className="h-3 w-3" />
      case "resolved":
        return <CheckCircle className="h-3 w-3" />
      default:
        return <MessageCircle className="h-3 w-3" />
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Recent Conversations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            Loading conversations...
          </div>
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
            Recent Conversations
          </CardTitle>
          <Link href="/chat">
            <Button variant="outline" size="sm">
              View All
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {recentChats.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No recent conversations
          </div>
        ) : (
          recentChats.map((chat) => (
            <Link key={chat.id} href={`/chat?subject=${chat.subject}&type=${chat.type}`}>
              <Card className="border-border hover:border-primary/30 transition-colors cursor-pointer group">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium text-primary group-hover:text-primary/80">{chat.subject}</span>
                        {chat.studentName && (
                          <span className="text-xs text-muted-foreground">({chat.studentName})</span>
                        )}
                        <Badge variant={chat.type === "mentor" ? "default" : "secondary"} className="text-xs">
                          {chat.type === "mentor" ? (
                            <>
                              <Users className="h-3 w-3 mr-1" />
                              Mentor
                            </>
                          ) : (
                            <>
                              <Bot className="h-3 w-3 mr-1" />
                              AI Assistant
                            </>
                          )}
                        </Badge>
                        <Badge variant="outline" className={`text-xs ${getStatusColor(chat.status)}`}>
                          {getStatusIcon(chat.status)}
                          <span className="ml-1 capitalize">{chat.status}</span>
                        </Badge>
                        {chat.unread && <div className="w-2 h-2 bg-primary rounded-full"></div>}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2 truncate">{chat.lastMessage}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <span className="text-xs text-muted-foreground">{chat.timestamp}</span>
                          {chat.verified && chat.type === "mentor" && (
                            <Badge variant="outline" className="text-xs text-green-600 border-green-600">
                              ✓ Verified
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}

        {/* Quick Start New Chat */}
        <Link href="/chat">
          <Card className="border-dashed border-2 border-border hover:border-primary/50 transition-colors cursor-pointer group">
            <CardContent className="p-4">
              <div className="flex items-center justify-center gap-2 text-muted-foreground group-hover:text-primary transition-colors">
                <MessageCircle className="h-5 w-5" />
                <span className="font-medium">Start New Conversation</span>
              </div>
            </CardContent>
          </Card>
        </Link>
      </CardContent>
    </Card>
  )
}
