"use client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AIStudyFeatures } from "@/components/ai-study-features"
import { Bot, Users, ArrowLeft, Send } from "lucide-react"
import { useState } from "react"
import { useAuth } from "@/contexts/AuthContext"

// Enhanced ChatInterface component with AI integration
function ChatInterface({
  subject,
  type,
  onBack,
}: {
  subject: string
  type: "mentor" | "ai"
  onBack: () => void
}) {
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState([
    {
      id: "1",
      content: `Hi! I'm here to help you with ${subject}. What would you like to learn today?`,
      sender: type === "mentor" ? "teacher" : "ai",
      timestamp: new Date(),
      verified: false,
      type: type === "mentor" ? "teacher" : "ai_study_assistant",
    },
  ])
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [showAIFeatures, setShowAIFeatures] = useState(type === "ai")

  const handleSendMessage = async () => {
    if (!message.trim()) return

    const newMessage = {
      id: Date.now().toString(),
      content: message,
      sender: "student",
      timestamp: new Date(),
      verified: false,
      type: "student",
    }


    setMessages((prev) => [...prev, newMessage])
    const currentMessage = message
    setMessage("")
    setIsLoading(true)

    try {
      // Call appropriate AI endpoint
      const endpoint = type === "mentor" ? "/api/chat/mentor" : "/api/chat/ai"
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: user?.fullName || "student", 
          message: currentMessage,
          subject,
          chatHistory: messages.slice(-5), // Send last 5 messages for context
        }),
      })

      const data = await response.json()

      if (data.response) {
        const aiResponse = {
          id: (Date.now() + 1).toString(),
          content: data.response,
          sender: type === "mentor" ? "ai" : "ai",
          timestamp: new Date(),
          verified: false,
          type: data.type,
          needsVerification: data.needsVerification || false,
        }
        setMessages((prev) => [...prev, aiResponse])
      }
    } catch (error) {
      console.error("Failed to get AI response:", error)
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        content: "Sorry, I'm having trouble responding right now. Please try again.",
        sender: "ai",
        timestamp: new Date(),
        verified: false,
        type: "error",
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleAIFeatureSelect = (feature: string) => {
    let featureMessage = ""
    switch (feature) {
      case "quiz":
        featureMessage = `Generate a practice quiz for ${subject} based on my current level`
        break
      case "explain":
        featureMessage = `Explain a complex ${subject} concept in simple terms`
        break
      case "examples":
        featureMessage = `Show me step-by-step examples for ${subject} problems`
        break
      case "flashcards":
        featureMessage = `Create flashcards for key ${subject} concepts`
        break
      case "summary":
        featureMessage = `Provide a summary of important ${subject} topics`
        break
      case "homework":
        featureMessage = `Help me with my ${subject} homework`
        break
      case "study-plan":
        featureMessage = `Create a personalized study plan for ${subject}`
        break
    }
    setMessage(featureMessage)
  }
      if (!user) {
        return <div>Loading...</div>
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
            <h2 className="font-heading font-semibold">{subject}</h2>
            <div className="flex items-center gap-2">
              <Badge variant={type === "mentor" ? "default" : "secondary"} className="text-xs">
                {type === "mentor" ? (
                  <>
                    <Users className="h-3 w-3 mr-1" />
                    Mentor Chat
                  </>
                ) : (
                  <>
                    <Bot className="h-3 w-3 mr-1" />
                    AI Assistant
                  </>
                )}
              </Badge>
            </div>
          </div>
          {type === "ai" && (
            <Button variant="outline" size="sm" onClick={() => setShowAIFeatures(!showAIFeatures)}>
              {showAIFeatures ? "Hide" : "Show"} Tools
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Messages */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === "student" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] sm:max-w-[80%] p-3 rounded-lg ${
                    msg.sender === "student"
                      ? "bg-primary text-primary-foreground"
                      : msg.sender === "ai"
                        ? "bg-secondary/20 border border-secondary/30"
                        : "bg-card border border-border"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs opacity-70">{msg.timestamp.toLocaleTimeString()}</span>
                    {msg.sender === "ai" && (
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          <Bot className="h-3 w-3 mr-1" />
                          AI Response
                        </Badge>
                        {msg.type === "ai_study_assistant" && !msg.verified ? (
                          <Badge variant="outline" className="text-xs text-yellow-600 border-yellow-600">
                            ⏳ Pending Verification
                          </Badge>
                        ) : msg.verified ? (
                          <Badge variant="outline" className="text-xs text-green-600 border-green-600">
                            ✓ Teacher Verified
                          </Badge>
                        ) : null}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-secondary/20 border border-secondary/30 p-3 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    <span className="text-sm">AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Message Input */}
          <div className="bg-card border-t border-border p-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={`Ask your ${subject} question...`}
                className="flex-1 px-3 py-2 text-sm sm:text-base bg-background border border-border rounded-lg focus:outline-none focus:border-primary"
                onKeyPress={(e) => e.key === "Enter" && !isLoading && handleSendMessage()}
                disabled={isLoading}
              />
              <Button onClick={handleSendMessage} disabled={!message.trim() || isLoading} size="sm" className="px-3 sm:px-4">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* AI Study Features Sidebar */}
        {showAIFeatures && type === "ai" && (
          <div className="hidden lg:block w-80 border-l border-border bg-card/50 p-4 overflow-y-auto">
            <AIStudyFeatures subject={subject} onFeatureSelect={handleAIFeatureSelect} />
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatInterface
