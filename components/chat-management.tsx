"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { MessageCircle, Clock, CheckCircle, Bot, Users, AlertTriangle, ArrowRight, TrendingUp, Eye } from "lucide-react"
import Link from "next/link"

export function ChatManagement() {
  const chatStats = {
    activeChats: 12,
    pendingVerification: 3,
    resolvedToday: 8,
    aiAccuracy: 89,
    averageResponseTime: "8.5 min",
    studentSatisfaction: 4.7,
  }

  const urgentChats = [
    {
      id: "urgent-1",
      studentName: "Anonymous Student #1247",
      subject: "Mathematics",
      question: "I'm really struggling with calculus derivatives...",
      waitTime: "25 min",
      priority: "high" as const,
      hasAiResponse: true,
    },
    {
      id: "urgent-2",
      studentName: "Anonymous Student #8392",
      subject: "Physics",
      question: "Can someone explain quantum mechanics basics?",
      waitTime: "18 min",
      priority: "medium" as const,
      hasAiResponse: false,
    },
  ]

  const verificationQueue = [
    {
      id: "verify-1",
      subject: "Chemistry",
      aiConfidence: 0.94,
      studentQuestion: "How do chemical bonds form?",
      waitTime: "5 min",
    },
    {
      id: "verify-2",
      subject: "Mathematics",
      aiConfidence: 0.87,
      studentQuestion: "Explain integration by parts",
      waitTime: "12 min",
    },
  ]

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
          <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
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
          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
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
