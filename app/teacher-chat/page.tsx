"use client"

import { MobileNav } from "@/components/mobile-nav"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  MessageCircle,
  Search,
  Clock,
  CheckCircle,
  Bot,
  Send,
  ThumbsUp,
  ThumbsDown,
  Edit3,
  ArrowLeft,
} from "lucide-react"
import { useState } from "react"

export default function TeacherChatPage() {
  const [selectedChat, setSelectedChat] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  const studentChats = [
    {
      id: "1",
      studentName: "Anonymous Student #1247",
      subject: "Mathematics",
      lastMessage: "Can you help me understand quadratic equations?",
      timestamp: "2 min ago",
      status: "pending" as const,
      unread: true,
      priority: "high" as const,
    },
    {
      id: "2",
      studentName: "Anonymous Student #8392",
      subject: "Physics",
      lastMessage: "I'm confused about Newton's third law",
      timestamp: "15 min ago",
      status: "ai_responded" as const,
      unread: true,
      priority: "medium" as const,
    },
    {
      id: "3",
      studentName: "Anonymous Student #5621",
      subject: "Chemistry",
      lastMessage: "Thank you for the explanation!",
      timestamp: "1 hour ago",
      status: "resolved" as const,
      unread: false,
      priority: "low" as const,
    },
  ]

  const filteredChats = studentChats.filter(
    (chat) =>
      chat.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chat.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  if (selectedChat) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <TeacherChatInterface
          chatId={selectedChat}
          onBack={() => setSelectedChat(null)}
          chat={studentChats.find((c) => c.id === selectedChat)!}
        />
        <MobileNav />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <div className="max-w-6xl mx-auto p-4 pt-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-heading font-bold">Student Conversations</h1>
            <p className="text-muted-foreground">Manage student questions with AI assistance</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-green-600 border-green-600">
              <CheckCircle className="h-3 w-3 mr-1" />3 Resolved Today
            </Badge>
            <Badge variant="outline" className="text-yellow-600 border-yellow-600">
              <Clock className="h-3 w-3 mr-1" />2 Pending
            </Badge>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline">All Subjects</Button>
          <Button variant="outline">Priority</Button>
        </div>

        {/* Chat List */}
        <div className="grid gap-4">
          {filteredChats.map((chat) => (
            <Card
              key={chat.id}
              className={`border-border hover:border-primary/30 transition-colors cursor-pointer ${
                chat.unread ? "bg-card/80" : "bg-card/40"
              }`}
              onClick={() => setSelectedChat(chat.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium">{chat.studentName}</span>
                      <Badge variant="outline" className="text-xs">
                        {chat.subject}
                      </Badge>
                      <Badge
                        variant={
                          chat.priority === "high"
                            ? "destructive"
                            : chat.priority === "medium"
                              ? "default"
                              : "secondary"
                        }
                        className="text-xs"
                      >
                        {chat.priority}
                      </Badge>
                      {chat.unread && <div className="w-2 h-2 bg-primary rounded-full"></div>}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{chat.lastMessage}</p>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-muted-foreground">{chat.timestamp}</span>
                      <div className="flex items-center gap-1">
                        {chat.status === "pending" && (
                          <>
                            <Clock className="h-3 w-3 text-yellow-500" />
                            <span className="text-xs text-yellow-600">Awaiting Response</span>
                          </>
                        )}
                        {chat.status === "ai_responded" && (
                          <>
                            <Bot className="h-3 w-3 text-blue-500" />
                            <span className="text-xs text-blue-600">AI Suggested Response</span>
                          </>
                        )}
                        {chat.status === "resolved" && (
                          <>
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            <span className="text-xs text-green-600">Resolved</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <MessageCircle className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">12</div>
              <div className="text-sm text-muted-foreground">Active Chats</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">8</div>
              <div className="text-sm text-muted-foreground">Resolved Today</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">15</div>
              <div className="text-sm text-muted-foreground">AI Assists</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">4.8</div>
              <div className="text-sm text-muted-foreground">Avg Rating</div>
            </CardContent>
          </Card>
        </div>
      </div>
      <MobileNav />
    </div>
  )
}

// Teacher Chat Interface Component
function TeacherChatInterface({
  chatId,
  onBack,
  chat,
}: {
  chatId: string
  onBack: () => void
  chat: any
}) {
  const [messages, setMessages] = useState([
    {
      id: "1",
      content: "Hi! I'm having trouble understanding quadratic equations. Can you help me solve x² + 5x + 6 = 0?",
      sender: "student",
      timestamp: new Date(Date.now() - 300000),
      verified: false,
    },
    {
      id: "2",
      content:
        "I can help you solve this quadratic equation step by step!\n\nFor x² + 5x + 6 = 0, we can use factoring:\n\n1) Look for two numbers that multiply to 6 and add to 5\n2) Those numbers are 2 and 3 (2×3=6, 2+3=5)\n3) So we can write: (x + 2)(x + 3) = 0\n4) This gives us x = -2 or x = -3\n\nWould you like me to show you another method like the quadratic formula?",
      sender: "ai",
      timestamp: new Date(Date.now() - 240000),
      verified: false,
      needsVerification: true,
      aiSuggestion: true,
    },
  ])

  const [customResponse, setCustomResponse] = useState("")
  const [editingAI, setEditingAI] = useState<string | null>(null)
  const [editedContent, setEditedContent] = useState("")

  const handleVerifyAI = (messageId: string) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === messageId ? { ...msg, verified: true, needsVerification: false } : msg)),
    )
  }

  const handleRejectAI = (messageId: string) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== messageId))
  }

  const handleEditAI = (messageId: string, content: string) => {
    setEditingAI(messageId)
    setEditedContent(content)
  }

  const handleSaveEdit = (messageId: string) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId ? { ...msg, content: editedContent, verified: true, needsVerification: false } : msg,
      ),
    )
    setEditingAI(null)
    setEditedContent("")
  }

  const handleSendCustom = () => {
    if (!customResponse.trim()) return

    const newMessage = {
      id: Date.now().toString(),
      content: customResponse,
      sender: "teacher",
      timestamp: new Date(),
      verified: true,
    }

    setMessages((prev) => [...prev, newMessage])
    setCustomResponse("")
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Chat Header */}
      <div className="bg-card border-b border-border p-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h2 className="font-heading font-semibold">{chat.studentName}</h2>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {chat.subject}
              </Badge>
              <Badge variant={chat.priority === "high" ? "destructive" : "default"} className="text-xs">
                {chat.priority} priority
              </Badge>
            </div>
          </div>
          <Button variant="outline" size="sm">
            Mark Resolved
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === "student" ? "justify-start" : "justify-end"}`}>
            <div className="max-w-[80%]">
              <div
                className={`p-3 rounded-lg ${
                  msg.sender === "student"
                    ? "bg-secondary/20 border border-secondary/30"
                    : msg.sender === "ai"
                      ? "bg-blue-50 border border-blue-200"
                      : "bg-primary text-primary-foreground"
                }`}
              >
                {editingAI === msg.id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editedContent}
                      onChange={(e) => setEditedContent(e.target.value)}
                      className="min-h-[100px]"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleSaveEdit(msg.id)}>
                        Save
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setEditingAI(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                )}

                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs opacity-70">{msg.timestamp.toLocaleTimeString()}</span>
                  {msg.aiSuggestion && (
                    <Badge variant="outline" className="text-xs">
                      <Bot className="h-3 w-3 mr-1" />
                      AI Suggestion
                    </Badge>
                  )}
                </div>
              </div>

              {/* AI Response Actions */}
              {msg.aiSuggestion && msg.needsVerification && editingAI !== msg.id && (
                <div className="flex items-center gap-2 mt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleVerifyAI(msg.id)}
                    className="text-green-600 border-green-600 hover:bg-green-50"
                  >
                    <ThumbsUp className="h-3 w-3 mr-1" />
                    Approve & Send
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEditAI(msg.id, msg.content)}
                    className="text-blue-600 border-blue-600 hover:bg-blue-50"
                  >
                    <Edit3 className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRejectAI(msg.id)}
                    className="text-red-600 border-red-600 hover:bg-red-50"
                  >
                    <ThumbsDown className="h-3 w-3 mr-1" />
                    Reject
                  </Button>
                </div>
              )}

              {msg.verified && msg.aiSuggestion && (
                <div className="mt-2">
                  <Badge variant="outline" className="text-xs text-green-600 border-green-600">
                    ✓ Verified & Sent to Student
                  </Badge>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Response Input */}
      <div className="bg-card border-t border-border p-4 space-y-4">
        {/* AI Suggestion Button */}
        <div className="flex justify-center">
          <Button variant="outline" className="text-blue-600 border-blue-600 bg-transparent">
            <Bot className="h-4 w-4 mr-2" />
            Get AI Suggestion
          </Button>
        </div>

        {/* Custom Response */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Your Response:</label>
          <div className="flex gap-2">
            <Textarea
              value={customResponse}
              onChange={(e) => setCustomResponse(e.target.value)}
              placeholder="Type your response to the student..."
              className="flex-1 min-h-[80px]"
            />
            <Button onClick={handleSendCustom} disabled={!customResponse.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
