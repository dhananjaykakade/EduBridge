import { NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"
import Groq from "groq-sdk"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "")
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "" })

export async function POST(req: Request) {
  try {
    const { message, subject, fullName } = await req.json()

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

    const prompt = `Subject: ${subject}\n Student asked: ${message}\n\nPlease respond in a clear, helpful way. ${fullName ? `The student's name is ${fullName}.` : ""} Keep the response concise and focused on the subject.`

    let aiResponse: string

    try {
      // ✅ Try Gemini first
      const model = genAI.getGenerativeModel({ model: "gemini-pro" })
      const chat = model.startChat()
      const result = await chat.sendMessage(prompt)
      aiResponse = result.response.text()
    } catch (geminiError) {
      console.warn("Gemini API failed, falling back to Groq:", geminiError)

      // ✅ Fallback to Groq
      const groqResponse = await groq.chat.completions.create({
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.7,
        max_tokens: 1024,
      })

      aiResponse = groqResponse.choices[0]?.message?.content || "I couldn't generate a response. Please try again."
    }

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
