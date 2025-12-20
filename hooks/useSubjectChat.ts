// hooks/useSubjectChat.ts
import { useEffect, useState, useCallback } from "react"
import { supabase } from "@/lib/supabaseClient"
// Define types locally since @/types doesn't exist
interface User {
  id: string
  email: string
  fullName: string
  role: 'student' | 'teacher' | 'admin'
  subjects?: string[]
}

interface Message {
  id: string
  content: string
  sender_id: string
  receiver_id?: string
  subject: string
  is_from_ai?: boolean
  verified?: boolean
  created_at: string
}

interface ChatSession {
  id: string
  subject: string
  participants: string[]
}



export type ChatMessage = {
  id: string
  subject: string
  room_id?: string | null
  sender_id: string
  sender_name?: string
  sender_role?: 'student' | 'teacher' | 'admin'
  receiver_id?: string | null
  receiver_name?: string
  content: string
  message_type?: string
  is_from_ai?: boolean
  verified?: boolean
  corrected_text?: string | null
  created_at: string
  updated_at?: string
}

export function useSubjectChat({
  subject,
  userId,
  userRole,
  userName,
  studentId // Optional: for teachers viewing a specific student's chat
}: {
  subject: string
  userId: string
  userRole: User['role']
  userName: string
  studentId?: string
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load initial messages
  useEffect(() => {
    async function loadMessages() {
      if (!subject || !userId) {
        setIsLoading(false)
        return
      }

      try {
        setIsLoading(true)
        setError(null)
        
        // Determine which user's messages to show
        // If studentId is provided (teacher viewing student), show that student's messages
        // Otherwise show current user's messages
        const targetUserId = studentId || userId
        
        // Get ALL messages in this subject where the target user is involved
        // This includes: messages sent by user, messages sent TO user, and AI responses
        const { data: messagesData, error: messagesError } = await supabase
          .from("messages")
          .select("*")
          .eq("subject", subject)
          .or(`sender_id.eq.${targetUserId},receiver_id.eq.${targetUserId}`)
          .order("created_at", { ascending: true })

        if (messagesError) {
          console.error("Error loading messages:", messagesError)
          setError(messagesError.message)
          return
        }

        if (messagesData && messagesData.length > 0) {
          // Get unique sender IDs
          const senderIds = [...new Set(messagesData.map(m => m.sender_id).filter(Boolean))]
          
          console.log('Fetching users for IDs:', senderIds)
          
          // Fetch senders via API (bypasses RLS)
          const response = await fetch('/api/users/names', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userIds: senderIds })
          })
          
          const { users: sendersData, error: sendersError } = await response.json()
          
          console.log('Fetched senders data:', sendersData)
          console.log('Senders error:', sendersError)
          
          // Create a map for quick lookup
          const sendersMap = new Map(sendersData?.map((s: any) => [s.id, s]) || [])
          
          const formattedMessages = messagesData.map(msg => {
            const sender = sendersMap.get(msg.sender_id)
            
            console.log('Sender debug:', {
              sender_id: msg.sender_id,
              full_name: sender?.full_name,
              role: sender?.role,
              anonymous_name: sender?.anonymous_name
            })
            
            // Role-based name display
            let displayName = 'Unknown'
            
            if (sender?.role === 'teacher') {
              displayName = sender.full_name || 'Teacher'
            } else if (sender?.role === 'student') {
              displayName = sender.anonymous_name || 'Student'
            }
            
            console.log('→ Display name:', displayName)
            
            return {
              ...msg,
              sender_name: displayName,
              sender_role: sender?.role,
              receiver_name: null,
            }
          })
          setMessages(formattedMessages)
        } else {
          setMessages([])
        }
      } catch (err) {
        console.error("Error in loadMessages:", err)
        setError('Failed to load messages')
      } finally {
        setIsLoading(false)
      }
    }

    loadMessages()
  }, [subject, userId, studentId])

  // Subscribe to realtime updates
  useEffect(() => {
    if (!subject || !userId) return
    
    const targetUserId = studentId || userId
    
    const channel = supabase
      .channel(`messages-${subject}-${targetUserId}`)
      .on(
        "postgres_changes",
        { 
          event: "INSERT", 
          schema: "public", 
          table: "messages",
          filter: `subject=eq.${subject}`
        },
        async (payload) => {
          const newMsg = payload.new as ChatMessage
          
          // Only show messages relevant to this conversation
          // Include if: sent by target user, sent TO target user, or is AI response for target user
          const isRelevant = 
            newMsg.sender_id === targetUserId || 
            newMsg.receiver_id === targetUserId ||
            (newMsg.is_from_ai && newMsg.sender_id === targetUserId)
          
          if (!isRelevant) return
          
          // Fetch sender details via API (bypasses RLS)
          const response = await fetch('/api/users/names', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userIds: [payload.new.sender_id] })
          })
          
          const { users } = await response.json()
          const senderData = users?.[0]
          
          // Role-based name display
          let displayName = 'Unknown'
          if (senderData?.role === 'teacher') {
            displayName = senderData?.full_name || 'Teacher'
          } else if (senderData?.role === 'student') {
            displayName = senderData?.anonymous_name || 'Student'
          }
            
          const newMessage = {
            ...payload.new as ChatMessage,
            sender_name: displayName,
            sender_role: senderData?.role,
          }
          
          setMessages((prev) => {
            // Check if message already exists to prevent duplicates
            const exists = prev.some(m => m.id === newMessage.id)
            if (exists) return prev
            return [...prev, newMessage]
          })
        }
      )
      .on(
        "postgres_changes",
        { 
          event: "UPDATE", 
          schema: "public", 
          table: "messages", 
          filter: `subject=eq.${subject}` 
        },
        (payload) => {
          const updatedMessage = payload.new as ChatMessage
          
          setMessages((prev) =>
            prev.map((m) => {
              if (m.id === updatedMessage.id) {
                // Merge all fields to ensure verified status is updated
                return {
                  ...m,
                  ...updatedMessage,
                  // Preserve sender details from initial load
                  sender_name: m.sender_name,
                  sender_role: m.sender_role,
                  receiver_name: m.receiver_name,
                }
              }
              return m
            })
          )
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [subject, userId, studentId])

  // Send a message (student/teacher)
  const sendMessage = useCallback(async (content: string, receiverId?: string, askAI = true) => {
    if (!content.trim()) return
    
    // Auto-set receiver: if teacher viewing student chat, set receiver to that student
    const finalReceiverId = receiverId || studentId || null
    
    try {
      const { data, error } = await supabase
        .from("messages")
        .insert([{
          subject,
          sender_id: userId,
          receiver_id: finalReceiverId,
          content: content.trim(),
          is_from_ai: false,
          message_type: 'text'
        }])
        .select()
        .single()

      if (error) {
        setError(error.message)
        return
      }

      if (data) {
        // Don't manually add to state - let the realtime subscription handle it
        // This prevents duplicate messages
        
        // Call RAG API if enabled and user is student
        if (askAI && userRole === 'student' && !receiverId) {
          try {
            const resp = await fetch(
              `${process.env.NEXT_PUBLIC_RAG_URL || "http://localhost:8000"}/query`, 
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                  query: content, 
                  top_k: 3, 
                  model_name: "llama-3.3-70b-versatile",
                }),
              }
            )
            
            if (!resp.ok) throw new Error('RAG API request failed')
            
            const rag = await resp.json()

            // Insert AI response into Supabase
            const { data: aiData, error: aiError } = await supabase
              .from("messages")
              .insert([{
                subject,
                sender_id: userId, // AI response is linked to the student who asked
                content: rag.answer || "I couldn't find an answer to that question. Please try rephrasing or ask a teacher for help.",
                is_from_ai: true,
                message_type: 'text'
              }])
              .select()
              .single()

            // AI response will be handled by realtime subscription
            // No need to manually add to state
          } catch (err) {
            console.error("RAG error:", err)
            // Optionally send an error message
            const { data: errorData } = await supabase
              .from("messages")
              .insert([{
                subject,
                sender_id: userId,
                content: "Sorry, I'm having trouble accessing the knowledge base right now. Please try again later.",
                is_from_ai: true,
                message_type: 'text'
              }])
              .select()
              .single()
              
            // Error message will be handled by realtime subscription
            // No need to manually add to state
          }
        }
      }
    } catch (err) {
      setError('Failed to send message')
      console.error("Error sending message:", err)
    }
  }, [subject, userId, userRole, studentId])

  // Teacher verifies/corrects message
  const verifyMessage = useCallback(async (messageId: string, verified: boolean, correctedText?: string) => {
    try {
      // Optimistic update - immediately update UI
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id === messageId) {
            return {
              ...m,
              verified,
              corrected_text: correctedText?.trim() || m.corrected_text,
            }
          }
          return m
        })
      )
      
      const updateData: any = {
        verified,
      }
      
      // If corrected text is provided, update it
      if (correctedText && correctedText.trim()) {
        updateData.corrected_text = correctedText.trim()
      }
      
      const { data, error } = await supabase
        .from("messages")
        .update(updateData)
        .eq("id", messageId)
        .select()
        .single()

      if (error) {
        setError(error.message)
        console.error("Verify failed:", error)
        // Rollback optimistic update on error
        setMessages((prev) =>
          prev.map((m) => {
            if (m.id === messageId) {
              return {
                ...m,
                verified: !verified,
              }
            }
            return m
          })
        )
      } else {
        // Success - optimistic update already applied
      }
    } catch (err) {
      setError('Failed to verify message')
      console.error("Error verifying message:", err)
    }
  }, [])

  return { messages, sendMessage, verifyMessage, isLoading, error }
}