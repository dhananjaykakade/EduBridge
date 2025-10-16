import { NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "")

export async function POST(req: Request) {
  try {
    const { message, subject,fullName } = await req.json()

    // ✅ Basic input validation
    if (!message || !message.trim()) {
      return NextResponse.json({
        response: "Please type a question so I can help you 🙂",
        type: "ai_study_assistant",
        needsVerification: false,
      })
    }

    // ✅ Gibberish filter (3–6 random lowercase letters like "asd", "qwer")
    const gibberishPattern = /^[a-z]{3,6}$/i
    if (gibberishPattern.test(message.trim())) {
      return NextResponse.json({
        response: "Could you please enter a more complete question? 🙂",
        type: "ai_study_assistant",
        needsVerification: false,
      })
    }

    // ✅ Use Gemini
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })


    const chat = model.startChat()

    const prompt = `Subject: ${subject}\n Student asked: ${message}\n\nPlease respond in a clear, helpful way. ${fullName ? `The student's name is ${fullName}.` : ""} Keep the response concise and focused on the subject.`

    const result = await chat.sendMessage(prompt)
    const aiResponse = result.response.text()

    return NextResponse.json({
      response: aiResponse,
      type: "ai_study_assistant",
      needsVerification: false,
    })
  } catch (error) {
    console.error("AI API error:", error)
    return NextResponse.json(
      {
        response:
          "Sorry, I had trouble responding. Please try again in a moment.",
        type: "error",
        needsVerification: false,
      },
      { status: 500 }
    )
  }
}
