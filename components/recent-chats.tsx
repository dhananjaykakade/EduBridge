"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Bot, Users, Clock, CheckCircle, ArrowRight } from "lucide-react"
import Link from "next/link"

export function RecentChats() {
  const recentChats = [
    {
      id: "chat-1",
      subject: "Mathematics",
      type: "mentor" as const,
      lastMessage: "Thanks for explaining quadratic equations step by step!",
      timestamp: "5 min ago",
      status: "active" as const,
      unread: false,
      verified: true,
      responseCount: 8,
    },
    {
      id: "chat-2",
      subject: "Physics",
      type: "ai" as const,
      lastMessage: "Can you help me understand momentum conservation?",
      timestamp: "1 hour ago",
      status: "waiting" as const,
      unread: true,
      verified: false,
      responseCount: 3,
    },
    {
      id: "chat-3",
      subject: "Chemistry",
      type: "mentor" as const,
      lastMessage: "The periodic table explanation was very helpful!",
      timestamp: "2 hours ago",
      status: "resolved" as const,
      unread: false,
      verified: true,
      responseCount: 12,
    },
  ]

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
        {recentChats.map((chat) => (
          <Link key={chat.id} href={`/chat?subject=${chat.subject}&type=${chat.type}`}>
            <Card className="border-border hover:border-primary/30 transition-colors cursor-pointer group">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-primary group-hover:text-primary/80">{chat.subject}</span>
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
                        <span className="text-xs text-muted-foreground">{chat.responseCount} messages</span>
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
        ))}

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
