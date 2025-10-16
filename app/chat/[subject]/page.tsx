"use client"
import { useState, useRef, useEffect, useMemo, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send, Bot, User, MessageCircle, Edit, Check, X, Loader2 } from "lucide-react"
import { useSubjectChat } from "@/hooks/useSubjectChat"
import { useAuth } from "@/contexts/AuthContext"

interface SubjectChatProps {
  params: Promise<{ subject: string }>
}

export default function SubjectChat({ params }: SubjectChatProps) {
  // Properly unwrap the params promise
  const [resolvedParams, setResolvedParams] = useState<{ subject: string } | null>(null)
  const [input, setInput] = useState("")
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null)
  const [editContent, setEditContent] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { user } = useAuth()

  // Resolve the params promise
  useEffect(() => {
    async function resolveParams() {
      const resolved = await params
      console.log('Resolved params:', resolved)
      setResolvedParams(resolved)
    }
    resolveParams()
  }, [params])

  const { 
    messages, 
    sendMessage, 
    verifyMessage, 
    isLoading, 
    error 
  } = useSubjectChat({
    subject: resolvedParams?.subject || "",
    userId: user?.id || "",
    userRole: user?.role || "student",
    userName: user?.fullName || user?.anonymousName || "User"
  })

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = useCallback(() => {
    if (!input.trim() || !resolvedParams) return
    sendMessage(input)
    setInput("")
  }, [input, resolvedParams, sendMessage])

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }, [handleSend])

  const startEditing = useCallback((message: any) => {
    if (user?.role === 'teacher' && message.is_from_ai) {
      setEditingMessageId(message.id)
      setEditContent(message.corrected_text || message.content)
    }
  }, [user?.role])

  const cancelEditing = useCallback(() => {
    setEditingMessageId(null)
    setEditContent("")
  }, [])

  const saveEdit = useCallback(() => {
    if (editingMessageId && editContent.trim()) {
      verifyMessage(editingMessageId, true, editContent.trim())
      setEditingMessageId(null)
      setEditContent("")
    }
  }, [editingMessageId, editContent, verifyMessage])

  const approveMessage = useCallback((messageId: string) => {
    verifyMessage(messageId, true)
  }, [verifyMessage])

  const rejectMessage = useCallback((messageId: string) => {
    verifyMessage(messageId, false)
  }, [verifyMessage])

  if (!resolvedParams) {
    return (
      <Card className="w-full h-full">
        <CardContent className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </CardContent>
      </Card>
    )
  }

  if (!user) {
    return (
      <Card className="w-full h-full">
        <CardContent className="flex items-center justify-center h-64">
          <p>Please log in to access the chat.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            {resolvedParams.subject} Chat
            <Badge variant="secondary">
              {user.role === 'teacher' ? 'Teacher Mode' : 'Student Mode'}
            </Badge>
          </CardTitle>
          {isLoading && (
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          )}
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 overflow-hidden flex flex-col p-0">
        {error && (
          <div className="p-4 bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && !isLoading ? (
            <div className="text-center text-muted-foreground py-8">
              {user.role === 'teacher' 
                ? 'No messages yet. Students will appear here when they ask questions.' 
                : 'No messages yet. Start a conversation by asking a question!'}
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender_id === user.id && !message.is_from_ai ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-xs lg:max-w-md p-3 rounded-lg ${
                    message.sender_id === user.id
                      ? 'bg-primary text-primary-foreground'
                      : message.is_from_ai
                      ? 'bg-secondary text-secondary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <Avatar className="h-6 w-6 mt-0.5">
                      <AvatarFallback className="text-xs">
                        {message.is_from_ai 
                          ? <Bot className="h-3 w-3" /> 
                          : message.sender_name?.charAt(0) || 'U'
                        }
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium">
                          {message.is_from_ai 
                            ? 'AI Assistant' 
                            : message.sender_id === user.id 
                              ? 'You' 
                              : message.sender_name
                          }
                        </span>
                        {message.verified !== undefined && message.verified !== null && (
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${
                              message.verified 
                                ? 'text-green-600 border-green-600' 
                                : 'text-amber-600 border-amber-600'
                            }`}
                          >
                            {message.verified ? 'Verified' : 'Unverified'}
                          </Badge>
                        )}
                      </div>
                      
                      {editingMessageId === message.id ? (
                        <div className="space-y-2">
                          <Input
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="bg-background text-foreground"
                          />
                          <div className="flex gap-2">
                            <Button size="sm" onClick={saveEdit}>
                              <Check className="h-3 w-3 mr-1" />
                              Save
                            </Button>
                            <Button size="sm" variant="outline" onClick={cancelEditing}>
                              <X className="h-3 w-3 mr-1" />
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-sm whitespace-pre-wrap">
                            {message.corrected_text || message.content}
                          </p>
                          
                          {user.role === 'teacher' && message.is_from_ai && (
                            <div className="flex flex-wrap gap-1 sm:gap-2 mt-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-6 px-2 text-xs"
                                onClick={() => startEditing(message)}
                              >
                                <Edit className="h-3 w-3 mr-1" />
                                Correct
                              </Button>
                              {(message.verified === undefined || message.verified === null) && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-6 px-2 text-xs text-green-600 border-green-600"
                                    onClick={() => approveMessage(message.id)}
                                  >
                                    <Check className="h-3 w-3 mr-1" />
                                    Approve
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-6 px-2 text-xs text-red-600 border-red-600"
                                    onClick={() => rejectMessage(message.id)}
                                  >
                                    <X className="h-3 w-3 mr-1" />
                                    Reject
                                  </Button>
                                </>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="border-t p-4">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder={
                user.role === 'teacher' 
                  ? 'Type your response...' 
                  : `Ask a question about ${resolvedParams.subject}...`
              }
              disabled={isLoading}
            />
            <Button 
              onClick={handleSend} 
              disabled={!input.trim() || isLoading}
              size="icon"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}