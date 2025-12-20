import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(request: NextRequest) {
  try {
    const { studentQuestion, subject, chatHistory, teacherContext } = await request.json()

    // Create context from chat history
    const context = chatHistory.map((msg: any) => `${msg.sender}: ${msg.content}`).join("\n")

    const systemPrompt = `You are an AI assistant helping a teacher respond to student questions about ${subject}.
    
    Your role is to:
    1. Provide a comprehensive, pedagogically sound response that a teacher would give
    2. Include step-by-step explanations when appropriate
    3. Use teaching best practices and age-appropriate language
    4. Suggest follow-up questions or exercises to reinforce learning
    5. Be encouraging and supportive
    6. Include multiple approaches or methods when relevant
    
    The teacher will review and may modify your response before sending it to the student.
    Focus on being educational, accurate, and engaging.
    
    Teacher context: ${teacherContext || "General teaching approach"}`

    const { text } = await generateText({
      model: openai("gpt-4o"),
      system: systemPrompt,
      prompt: `Chat history: ${context}\n\nStudent's latest question: ${studentQuestion}\n\nProvide a helpful teacher response:`,
    })

    return NextResponse.json({
      suggestion: text,
      confidence: 0.85, // Mock confidence score
      teachingTips: [
        "Consider asking follow-up questions to check understanding",
        "Encourage the student to try similar problems",
        "Provide visual aids or examples if helpful",
      ],
    })
  } catch (error) {
    console.error("Teacher Assist Error:", error)
    return NextResponse.json({ error: "Failed to generate teaching suggestion" }, { status: 500 })
  }
}
