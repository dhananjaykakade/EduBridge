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
  userName
}: {
  subject: string
  userId: string
  userRole: User['role']
  userName: string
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
        
        console.log(`Loading messages for subject: ${subject}, userId: ${userId}`)
        
        // Filter messages where user is either sender or receiver, or it's a public message (no receiver_id)
        const { data, error } = await supabase
          .from("messages")
          .select(`
            *,
            sender:users!sender_id(id, full_name, role, anonymous_name),
            receiver:users!receiver_id(id, full_name, role, anonymous_name)
          `)
          .eq("subject", subject)
          .or(`sender_id.eq.${userId},receiver_id.eq.${userId},receiver_id.is.null`)
          .order("created_at", { ascending: true })

        if (error) {
          console.error("Error loading messages:", error)
          setError(error.message)
          return
        }

        if (data) {
          console.log(`Loaded ${data.length} messages for subject: ${subject}`)
          const formattedMessages = data.map(msg => ({
            ...msg,
            sender_name: msg.sender?.full_name || msg.sender?.anonymous_name || (msg.sender?.role === 'teacher' ? 'Teacher' : 'Unknown'),
            sender_role: msg.sender?.role,
            receiver_name: msg.receiver?.full_name || msg.receiver?.anonymous_name || null,
          }))
          setMessages(formattedMessages)
        } else {
          console.log(`No messages found for subject: ${subject}`)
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
  }, [subject, userId])

  // Subscribe to realtime updates
  useEffect(() => {
    if (!subject || !userId) return

    console.log(`Setting up realtime subscription for subject: ${subject}`)
    
    const channel = supabase
      .channel(`messages-${subject}-${userId}`)
      .on(
        "postgres_changes",
        { 
          event: "INSERT", 
          schema: "public", 
          table: "messages", 
          filter: `subject=eq.${subject}` 
        },
        async (payload) => {
          console.log('New message received via realtime:', payload.new)
          
          // Only process messages that are relevant to this user
          const message = payload.new as ChatMessage;
          const isRelevant = message.sender_id === userId || 
                           message.receiver_id === userId || 
                           message.receiver_id === null; // Public messages
          
          if (!isRelevant) {
            console.log('Message not relevant to current user, skipping')
            return;
          }
          
          // Fetch sender details for the new message
          const { data: senderData } = await supabase
            .from('users')
            .select('full_name, role, anonymous_name')
            .eq('id', payload.new.sender_id)
            .single()
            
          const newMessage = {
            ...payload.new as ChatMessage,
            sender_name: senderData?.full_name || senderData?.anonymous_name || (senderData?.role === 'teacher' ? 'Teacher' : 'Unknown'),
            sender_role: senderData?.role,
          }
          
          setMessages((prev) => {
            // Check if message already exists to prevent duplicates
            const exists = prev.some(m => m.id === newMessage.id)
            if (exists) {
              console.log('Message already exists, skipping duplicate')
              return prev
            }
            console.log('Adding new message to state')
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
          console.log('Message updated via realtime:', payload.new)
          setMessages((prev) =>
            prev.map((m) => 
              m.id === payload.new.id ? { ...m, ...payload.new as ChatMessage } : m
            )
          )
        }
      )
      .subscribe()

    return () => {
      console.log(`Cleaning up realtime subscription for subject: ${subject}`)
      supabase.removeChannel(channel)
    }
  }, [subject, userId])

  // Send a message (student/teacher)
  const sendMessage = useCallback(async (content: string, receiverId?: string, askAI = true) => {
    if (!content.trim()) return
    
    try {
      const { data, error } = await supabase
        .from("messages")
        .insert([{
          subject,
          sender_id: userId,
          receiver_id: receiverId || null,
          content: content.trim(),
          is_from_ai: false,
          message_type: 'text'
        }])
        .select(`
          *,
          sender:users!sender_id(full_name, role, anonymous_name)
        `)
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
                sender_id: userId || "ai", // Or use a system user ID for AI
                content: rag.answer || "I couldn't find an answer to that question. Please try rephrasing or ask a teacher for help.",
                is_from_ai: true,
                message_type: 'text'
              }])
              .select(`
                *,
                sender:users!sender_id(full_name, role, anonymous_name)
              `)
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
  }, [subject, userId, userRole, userName])

  // Teacher verifies/corrects message
  const verifyMessage = useCallback(async (messageId: string, verified: boolean, correctedText?: string) => {
    try {
      const updateData: any = {
        verified,
        updated_at: new Date().toISOString(),
      }
      
      // If corrected text is provided, update the main content column
      if (correctedText && correctedText.trim()) {
        updateData.content = correctedText.trim()
      }
      
      const { error } = await supabase
        .from("messages")
        .update(updateData)
        .eq("id", messageId)

      if (error) {
        setError(error.message)
        console.error("Verify failed:", error)
      }
    } catch (err) {
      setError('Failed to verify message')
      console.error("Error verifying message:", err)
    }
  }, [])

  return { messages, sendMessage, verifyMessage, isLoading, error }
}