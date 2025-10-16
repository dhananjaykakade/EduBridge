"use client"

import { memo, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Bot, Edit, Check, X } from "lucide-react"

interface Message {
  id: string
  content: string
  sender_id: string
  sender_name?: string
  is_from_ai: boolean
  verified?: boolean | null
  corrected_text?: string
  created_at: string
}

interface OptimizedMessageListProps {
  messages: Message[]
  currentUserId: string
  userRole: string
  editingMessageId: string | null
  editContent: string
  onStartEditing: (message: Message) => void
  onCancelEditing: () => void
  onSaveEdit: () => void
  onApproveMessage: (messageId: string) => void
  onRejectMessage: (messageId: string) => void
  onEditContentChange: (content: string) => void
}

// Memoized individual message component
const MessageItem = memo(({ 
  message, 
  currentUserId, 
  userRole, 
  editingMessageId, 
  editContent,
  onStartEditing,
  onCancelEditing,
  onSaveEdit,
  onApproveMessage,
  onRejectMessage,
  onEditContentChange
}: {
  message: Message
  currentUserId: string
  userRole: string
  editingMessageId: string | null
  editContent: string
  onStartEditing: (message: Message) => void
  onCancelEditing: () => void
  onSaveEdit: () => void
  onApproveMessage: (messageId: string) => void
  onRejectMessage: (messageId: string) => void
  onEditContentChange: (content: string) => void
}) => {
  const isCurrentUser = message.sender_id === currentUserId && !message.is_from_ai
  const isTeacher = userRole === 'teacher'
  const canEdit = isTeacher && message.is_from_ai
  const needsVerification = message.verified === undefined || message.verified === null

  return (
    <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] sm:max-w-xs lg:max-w-md p-3 rounded-lg ${
          isCurrentUser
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
                  : message.sender_id === currentUserId 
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
                  onChange={(e) => onEditContentChange(e.target.value)}
                  className="bg-background text-foreground"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={onSaveEdit}>
                    <Check className="h-3 w-3 mr-1" />
                    Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={onCancelEditing}>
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
                
                {canEdit && (
                  <div className="flex flex-wrap gap-1 sm:gap-2 mt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-6 px-2 text-xs"
                      onClick={() => onStartEditing(message)}
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Correct
                    </Button>
                    {needsVerification && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-6 px-2 text-xs text-green-600 border-green-600"
                          onClick={() => onApproveMessage(message.id)}
                        >
                          <Check className="h-3 w-3 mr-1" />
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-6 px-2 text-xs text-red-600 border-red-600"
                          onClick={() => onRejectMessage(message.id)}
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
  )
})

MessageItem.displayName = 'MessageItem'

export const OptimizedMessageList = memo(({
  messages,
  currentUserId,
  userRole,
  editingMessageId,
  editContent,
  onStartEditing,
  onCancelEditing,
  onSaveEdit,
  onApproveMessage,
  onRejectMessage,
  onEditContentChange
}: OptimizedMessageListProps) => {
  // Memoize the message list to prevent unnecessary re-renders
  const messageList = useMemo(() => {
    return messages.map((message) => (
      <MessageItem
        key={message.id}
        message={message}
        currentUserId={currentUserId}
        userRole={userRole}
        editingMessageId={editingMessageId}
        editContent={editContent}
        onStartEditing={onStartEditing}
        onCancelEditing={onCancelEditing}
        onSaveEdit={onSaveEdit}
        onApproveMessage={onApproveMessage}
        onRejectMessage={onRejectMessage}
        onEditContentChange={onEditContentChange}
      />
    ))
  }, [
    messages,
    currentUserId,
    userRole,
    editingMessageId,
    editContent,
    onStartEditing,
    onCancelEditing,
    onSaveEdit,
    onApproveMessage,
    onRejectMessage,
    onEditContentChange
  ])

  return (
    <div className="space-y-4">
      {messageList}
    </div>
  )
})

OptimizedMessageList.displayName = 'OptimizedMessageList'
