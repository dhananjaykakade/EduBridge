import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    // Mock data - in real app, fetch from database
    const pendingVerifications = [
      {
        id: "verify_1",
        messageId: "msg_123",
        studentId: "student_456",
        studentName: "Anonymous Student #1247",
        subject: "Mathematics",
        originalQuestion: "Can you help me understand quadratic equations?",
        aiResponse:
          "I can help you solve this quadratic equation step by step!\n\nFor x² + 5x + 6 = 0, we can use factoring...",
        confidence: 0.92,
        timestamp: new Date(Date.now() - 300000).toISOString(),
        priority: "high",
        chatId: "chat_789",
      },
      {
        id: "verify_2",
        messageId: "msg_124",
        studentId: "student_457",
        studentName: "Anonymous Student #8392",
        subject: "Physics",
        originalQuestion: "What is Newton's third law?",
        aiResponse: "Newton's third law states that for every action, there is an equal and opposite reaction...",
        confidence: 0.88,
        timestamp: new Date(Date.now() - 600000).toISOString(),
        priority: "medium",
        chatId: "chat_790",
      },
    ]

    return NextResponse.json({
      pendingVerifications,
      totalPending: pendingVerifications.length,
      averageWaitTime: "12 minutes",
    })
  } catch (error) {
    console.error("Verification Queue Error:", error)
    return NextResponse.json({ error: "Failed to fetch verification queue" }, { status: 500 })
  }
}
