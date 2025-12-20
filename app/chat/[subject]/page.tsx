"use client"
import { useState, useRef, useEffect, useMemo, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Send, Bot, MessageCircle, Edit, Check, X, Loader2, ArrowLeft } from "lucide-react"
import { useSubjectChat } from "@/hooks/useSubjectChat"
import { useAuth } from "@/contexts/AuthContext"
import { MarkdownMessage } from "@/components/markdown-message"

// Utility to format message timestamps
const formatTime = (timestamp: string | Date | undefined) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`
  return date.toLocaleDateString()
}

interface SubjectChatProps {
  params: Promise<{ subject: string }>
  searchParams: Promise<{ student?: string }>
}

export default function SubjectChat({ params, searchParams }: SubjectChatProps) {
  // Properly unwrap the params promise
  const router = useRouter()
  const [resolvedParams, setResolvedParams] = useState<{ subject: string } | null>(null)
  const [resolvedSearchParams, setResolvedSearchParams] = useState<{ student?: string } | null>(null)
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

  // Resolve searchParams
  useEffect(() => {
    async function resolveSearch() {
      const resolved = await searchParams
      console.log('Resolved searchParams:', resolved)
      setResolvedSearchParams(resolved)
    }
    resolveSearch()
  }, [searchParams])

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
    userName: user?.fullName || user?.anonymousName || "User",
    studentId: resolvedSearchParams?.student // For teachers viewing student chats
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
      <div className="flex flex-col w-full h-[calc(100vh-4rem)] border rounded-lg bg-background shadow-sm items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground mt-2">Loading chat...</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex flex-col w-full h-[calc(100vh-4rem)] border rounded-lg bg-background shadow-sm items-center justify-center">
        <MessageCircle className="h-12 w-12 text-muted-foreground/30 mb-3" />
        <p className="text-sm text-muted-foreground">Please log in to access the chat.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col w-full h-screen border-0 md:border rounded-none md:rounded-lg bg-background shadow-none md:shadow-sm">
      {/* Header */}
      <div className="px-3 sm:px-4 md:px-6 py-2.5 sm:py-3 border-b bg-background/95 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            {/* Back button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="h-8 w-8 sm:h-9 sm:w-9 shrink-0"
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
            <MessageCircle className="h-5 w-5 text-primary shrink-0" />
            <h1 className="text-lg sm:text-xl font-semibold truncate">{resolvedParams.subject} Chat</h1>
            <Badge variant="secondary" className="text-xs px-2 shrink-0">
              {user.role === 'teacher' ? 'Teacher' : 'Student'}
            </Badge>
          </div>
          {isLoading && (
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          )}
        </div>
      </div>
      
      {/* Content Area */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {error && (
          <div className="p-4 bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}
        
        <div className="flex-1 overflow-y-auto px-2 sm:px-3 md:px-4 py-3 sm:py-4 space-y-2 sm:space-y-3">
          {messages.length === 0 && !isLoading ? (
            <div className="text-center text-muted-foreground py-12">
              <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p className="text-sm">
                {user.role === 'teacher' 
                  ? 'No messages yet. Students will appear here when they ask questions.' 
                  : 'No messages yet. Start a conversation by asking a question!'}
              </p>
            </div>
          ) : (
            messages.map((message, index) => {
              const isOwnMessage = message.sender_id === user.id && !message.is_from_ai
              const showAvatar = index === 0 || messages[index - 1].sender_id !== message.sender_id
              
              // Normalize verification status - handles boolean, number, string, null
              const verifiedValue: any = message.verified
              const verifiedStatus = verifiedValue === true || verifiedValue === 1 || verifiedValue === "true"
              const rejectedStatus = verifiedValue === false || verifiedValue === 0 || verifiedValue === "false"
              const isPending = verifiedValue === undefined || verifiedValue === null
              
              return (
                <div
                  key={message.id}
                  className={`flex gap-1.5 sm:gap-2 ${isOwnMessage ? 'justify-end' : 'justify-start'} ${showAvatar ? 'mt-3 sm:mt-4' : 'mt-0.5 sm:mt-1'}`}
                >
                  {/* Avatar for non-own messages */}
                  {!isOwnMessage && showAvatar && (
                    <Avatar className="h-6 w-6 sm:h-7 sm:w-7 mt-0.5 flex-shrink-0">
                      <AvatarFallback className="text-[10px] sm:text-xs">
                        {message.is_from_ai 
                          ? <Bot className="h-3.5 w-3.5" /> 
                          : message.sender_name?.charAt(0) || 'U'
                        }
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  {/* Spacer for grouped messages */}
                  {!isOwnMessage && !showAvatar && <div className="w-6 sm:w-7 flex-shrink-0" />}
                  
                  {/* Message Bubble */}
                  <div className="flex flex-col max-w-[85%] sm:max-w-[80%] md:max-w-sm lg:max-w-md">
                    {/* Sender name and metadata */}
                    {showAvatar && (
                      <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1 px-0.5 sm:px-1">
                        <span className="text-[10px] sm:text-xs font-medium text-muted-foreground">
                          {message.is_from_ai 
                            ? 'AI Assistant' 
                            : isOwnMessage 
                              ? 'You' 
                              : message.sender_name
                          }
                        </span>
                      </div>
                    )}
                    
                    {/* Verification Badge - Always show for AI messages if verified/rejected */}
                    {message.is_from_ai && !showAvatar && (verifiedStatus || rejectedStatus) && (
                      <div className="flex items-center gap-2 mb-1 px-1">
                        {verifiedStatus ? (
                          <Badge 
                            variant="outline" 
                            className="text-[10px] px-1.5 py-0 h-4 font-semibold text-emerald-700 border-emerald-400 bg-emerald-50 dark:text-emerald-400 dark:border-emerald-500 dark:bg-emerald-950/70"
                          >
                            ✓ Verified
                          </Badge>
                        ) : (
                          <Badge 
                            variant="outline" 
                            className="text-[10px] px-1.5 py-0 h-4 font-semibold text-rose-700 border-rose-400 bg-rose-50 dark:text-rose-400 dark:border-rose-500 dark:bg-rose-950/70"
                          >
                            ✕ Rejected
                          </Badge>
                        )}
                      </div>
                    )}
                    
                    {/* Badge when avatar shows */}
                    {message.is_from_ai && showAvatar && (verifiedStatus || rejectedStatus) && (
                      <div className="flex items-center gap-2 mb-1 px-1 -mt-7 ml-auto">
                        {verifiedStatus ? (
                          <Badge 
                            variant="outline" 
                            className="text-[10px] px-1.5 py-0 h-4 font-semibold text-emerald-700 border-emerald-400 bg-emerald-50 dark:text-emerald-400 dark:border-emerald-500 dark:bg-emerald-950/70"
                          >
                            ✓ Verified
                          </Badge>
                        ) : (
                          <Badge 
                            variant="outline" 
                            className="text-[10px] px-1.5 py-0 h-4 font-semibold text-rose-700 border-rose-400 bg-rose-50 dark:text-rose-400 dark:border-rose-500 dark:bg-rose-950/70"
                          >
                            ✕ Rejected
                          </Badge>
                        )}
                      </div>
                    )}
                    
                    {/* Bubble Container with hover controls */}
                    <div className="group relative">
                      <div
                        className={`px-2.5 sm:px-3 md:px-4 py-2 sm:py-2.5 rounded-2xl shadow-sm backdrop-blur-sm transition-all ${
                          isOwnMessage
                            ? 'bg-primary/90 text-primary-foreground'
                            : message.is_from_ai
                            ? 'bg-secondary/80 text-secondary-foreground'
                            : 'bg-muted/70 text-foreground'
                        }`}
                      >
                        {editingMessageId === message.id ? (
                          <div className="space-y-2">
                            <Input
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                              className="bg-background text-foreground rounded-xl"
                              autoFocus
                            />
                            <div className="flex gap-2">
                              <Button size="sm" onClick={saveEdit} className="h-7 text-xs">
                                <Check className="h-3 w-3 mr-1" />
                                Save
                              </Button>
                              <Button size="sm" variant="outline" onClick={cancelEditing} className="h-7 text-xs">
                                <X className="h-3 w-3 mr-1" />
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <>
                            {message.is_from_ai ? (
                              <MarkdownMessage 
                                content={message.corrected_text || message.content}
                                className="leading-relaxed text-[13px] sm:text-sm"
                              />
                            ) : (
                              <p className="text-[13px] sm:text-sm whitespace-pre-wrap leading-relaxed">
                                {message.corrected_text || message.content}
                              </p>
                            )}
                            
                            {/* Timestamp */}
                            <span className="text-[9px] sm:text-[10px] opacity-50 mt-0.5 sm:mt-1 block">
                              {formatTime((message as any).created_at)}
                            </span>
                          </>
                        )}
                      </div>
                      
                      {/* Teacher Controls - Hover Only (Desktop) */}
                      {user.role === 'teacher' && message.is_from_ai && editingMessageId !== message.id && (
                        <div className="absolute -top-2 right-2 hidden sm:flex gap-1 opacity-0 group-hover:opacity-100 transition-all bg-background/95 backdrop-blur-md rounded-full p-1 shadow-md border">
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-6 w-6 hover:bg-blue-100 rounded-full" 
                            onClick={() => startEditing(message)}
                            title="Edit"
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          {isPending && (
                            <>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-6 w-6 hover:bg-green-100 text-green-600 rounded-full" 
                                onClick={() => approveMessage(message.id)}
                                title="Approve"
                              >
                                <Check className="h-3 w-3" />
                              </Button>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-6 w-6 hover:bg-red-100 text-red-600 rounded-full" 
                                onClick={() => rejectMessage(message.id)}
                                title="Reject"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </>
                          )}
                        </div>
                      )}
                      
                      {/* Mobile Teacher Controls - Always Visible */}
                      {user.role === 'teacher' && message.is_from_ai && editingMessageId !== message.id && (
                        <div className="flex sm:hidden gap-1 mt-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-6 px-2 text-xs rounded-full"
                            onClick={() => startEditing(message)}
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            Edit
                          </Button>
                          {isPending && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-6 px-2 text-xs text-green-600 border-green-600 rounded-full"
                                onClick={() => approveMessage(message.id)}
                              >
                                <Check className="h-3 w-3 mr-1" />
                                OK
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-6 px-2 text-xs text-red-600 border-red-600 rounded-full"
                                onClick={() => rejectMessage(message.id)}
                              >
                                <X className="h-3 w-3 mr-1" />
                                No
                              </Button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-3 sm:p-4 md:p-5 border-t bg-background backdrop-blur-md">
          <div className="flex items-center gap-1.5 sm:gap-2">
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
              className="rounded-full px-3 sm:px-4 py-2 sm:py-2.5 md:py-3 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-primary/50 border-muted-foreground/20"
            />
            <Button 
              onClick={handleSend} 
              disabled={!input.trim() || isLoading}
              size="icon"
              className="rounded-full h-10 w-10 sm:h-11 sm:w-11 md:h-12 md:w-12 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm flex-shrink-0"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}