"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Clock, CheckCircle, XCircle, Edit3, Bot, AlertTriangle, TrendingUp, MessageSquare } from "lucide-react"
import { useState, useEffect } from "react"

interface VerificationItem {
  id: string
  messageId: string
  studentName: string
  subject: string
  originalQuestion: string
  aiResponse: string
  confidence: number
  timestamp: string
  priority: "high" | "medium" | "low"
  chatId: string
}

export function VerificationQueue() {
  const [pendingItems, setPendingItems] = useState<VerificationItem[]>([])
  const [selectedItem, setSelectedItem] = useState<VerificationItem | null>(null)
  const [editedResponse, setEditedResponse] = useState("")
  const [feedback, setFeedback] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    fetchVerificationQueue()
  }, [])

  const fetchVerificationQueue = async () => {
    try {
      const response = await fetch("/api/chat/verification-queue")
      const data = await response.json()
      setPendingItems(data.pendingVerifications || [])
    } catch (error) {
      console.error("Failed to fetch verification queue:", error)
    }
  }

  const handleVerificationAction = async (action: "approve" | "reject" | "edit", item: VerificationItem) => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/chat/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messageId: item.messageId,
          action,
          editedContent: action === "edit" ? editedResponse : null,
          teacherId: "teacher_123", // Mock teacher ID
          feedback: feedback || null,
        }),
      })

      const result = await response.json()

      if (result.success) {
        // Remove item from pending list
        setPendingItems((prev) => prev.filter((i) => i.id !== item.id))
        setSelectedItem(null)
        setEditedResponse("")
        setFeedback("")
      }
    } catch (error) {
      console.error("Verification action failed:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const selectItem = (item: VerificationItem) => {
    setSelectedItem(item)
    setEditedResponse(item.aiResponse)
    setFeedback("")
  }

  return (
    <div className="space-y-6">
      {/* Queue Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">{pendingItems.length}</div>
            <div className="text-sm text-muted-foreground">Pending Verification</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">24</div>
            <div className="text-sm text-muted-foreground">Verified Today</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">89%</div>
            <div className="text-sm text-muted-foreground">AI Accuracy</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">12m</div>
            <div className="text-sm text-muted-foreground">Avg Response Time</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Items List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Verification Queue
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-96 overflow-y-auto">
            {pendingItems.map((item) => (
              <Card
                key={item.id}
                className={`border-border hover:border-primary/30 transition-colors cursor-pointer ${
                  selectedItem?.id === item.id ? "border-primary" : ""
                }`}
                onClick={() => selectItem(item)}
              >
                <CardContent className="p-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{item.studentName}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {item.subject}
                        </Badge>
                        <Badge
                          variant={
                            item.priority === "high"
                              ? "destructive"
                              : item.priority === "medium"
                                ? "default"
                                : "secondary"
                          }
                          className="text-xs"
                        >
                          {item.priority}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{item.originalQuestion}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bot className="h-3 w-3 text-blue-500" />
                        <span className="text-xs">AI Confidence: {Math.round(item.confidence * 100)}%</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(item.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <Progress value={item.confidence * 100} className="h-1" />
                  </div>
                </CardContent>
              </Card>
            ))}
            {pendingItems.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No pending verifications</p>
                <p className="text-sm">Great job staying on top of student questions!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Verification Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Review & Verify
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedItem ? (
              <div className="space-y-4">
                {/* Student Question */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Student Question:</label>
                  <div className="p-3 bg-secondary/20 rounded-lg">
                    <p className="text-sm">{selectedItem.originalQuestion}</p>
                  </div>
                </div>

                {/* AI Response */}
                <div>
                  <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                    AI Response:
                    <Badge variant="outline" className="text-xs">
                      <Bot className="h-3 w-3 mr-1" />
                      {Math.round(selectedItem.confidence * 100)}% confidence
                    </Badge>
                  </label>
                  <Textarea
                    value={editedResponse}
                    onChange={(e) => setEditedResponse(e.target.value)}
                    className="min-h-[120px]"
                    placeholder="Review and edit the AI response..."
                  />
                </div>

                {/* Feedback */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Feedback for AI Improvement (Optional):</label>
                  <Textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="min-h-[60px]"
                    placeholder="Provide feedback to help improve AI responses..."
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleVerificationAction("approve", selectedItem)}
                    disabled={isLoading}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Approve & Send
                  </Button>
                  <Button
                    onClick={() => handleVerificationAction("edit", selectedItem)}
                    disabled={isLoading}
                    variant="outline"
                    className="flex-1"
                  >
                    <Edit3 className="h-4 w-4 mr-2" />
                    Edit & Send
                  </Button>
                  <Button
                    onClick={() => handleVerificationAction("reject", selectedItem)}
                    disabled={isLoading}
                    variant="outline"
                    className="flex-1 text-red-600 border-red-600 hover:bg-red-50"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                </div>

                {/* AI Insights */}
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-3">
                    <div className="flex items-start gap-2">
                      <TrendingUp className="h-4 w-4 text-blue-600 mt-0.5" />
                      <div>
                        <h4 className="text-sm font-medium text-blue-900">AI Insights</h4>
                        <p className="text-xs text-blue-700 mt-1">
                          This response covers the core concept well and includes step-by-step explanation. Consider
                          adding a visual diagram for better understanding.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <AlertTriangle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Select an item from the queue to review</p>
                <p className="text-sm">Choose a pending verification to get started</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
