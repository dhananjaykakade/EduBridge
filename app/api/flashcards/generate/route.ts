import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { supabaseAdmin } from '@/lib/supabase'

const RAG_API_URL = process.env.NEXT_PUBLIC_RAG_URL || 'http://localhost:8000'

interface FlashcardRequest {
  subject?: string
  count?: number
  style?: 'question_answer' | 'did_you_know'
}

interface Flashcard {
  id: string
  question: string
  answer: string
  source: string
  chunk_index: number
  style: string
}

interface FlashcardResponse {
  flashcards: Flashcard[]
  total_generated: number
  subject?: string
}

export async function POST(request: NextRequest) {
  try {
    // Get authorization header
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authorization token required' },
        { status: 401 }
      )
    }

    // Verify JWT token
    const token = authHeader.substring(7)
    const jwtSecret = process.env.JWT_SECRET
    if (!jwtSecret) {
      return NextResponse.json(
        { error: 'JWT secret not configured' },
        { status: 500 }
      )
    }

    let decoded
    try {
      decoded = jwt.verify(token, jwtSecret) as any
    } catch (error) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    // Parse request body
    let body: FlashcardRequest
    const contentType = request.headers.get('content-type') || ''
    try {
      if (contentType.includes('application/json')) {
        body = await request.json()
      } else if (contentType.includes('application/x-www-form-urlencoded')) {
        const formData = await request.formData()
        body = {
          subject: (formData.get('subject') as string) || undefined,
          count: formData.get('count') ? Number(formData.get('count')) : undefined,
          style: (formData.get('style') as any) || undefined,
        }
      } else {
        // Fallback attempt
        body = await request.json()
      }
    } catch (e) {
      console.error('Failed to parse request body for flashcard generation:', e)
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }
    const { subject, count = 10, style = 'question_answer' } = body

    // Validate request
    if (count < 1 || count > 50) {
      return NextResponse.json(
        { error: 'Count must be between 1 and 50' },
        { status: 400 }
      )
    }

    if (!['question_answer', 'did_you_know'].includes(style)) {
      return NextResponse.json(
        { error: 'Style must be either "question_answer" or "did_you_know"' },
        { status: 400 }
      )
    }

    // Call RAG API to generate flashcards
    try {
      const ragResponse = await fetch(`http://127.0.0.1:8000/generate-flashcards`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subject,
          count,
          style
        }),
      })

      if (!ragResponse.ok) {
        const errorText = await ragResponse.text()
        console.error('RAG API error:', errorText)
        return NextResponse.json(
          { error: `RAG API error (${ragResponse.status}): ${errorText}` },
          { status: 500 }
        )
      }

      const flashcardData: FlashcardResponse = await ragResponse.json()

      // Persist to Supabase 'flashcards' table
      // Schema expected:
      // id (uuid), note_id (uuid|null), question (text), answer (text), difficulty (smallint), created_by (uuid), created_at, updated_at
      const now = new Date().toISOString()
      const rows = flashcardData.flashcards.map((c) => ({
        id: c.id, // already uuid from Python service
        note_id: null,
        question: c.question,
        answer: c.answer,
        difficulty: 1,
        created_by: (decoded as any)?.userId,
        created_at: now,
        updated_at: now,
        // Optional extra columns if exist in DB
        subject: flashcardData.subject ?? subject ?? null,
        style: c.style,
        source: c.source,
        chunk_index: c.chunk_index,
      }))

      const { data: saved, error: saveError } = await supabaseAdmin
        .from('flashcards')
        .upsert(rows, { onConflict: 'id' })
        .select('*')

      if (saveError) {
        console.error('Supabase save error (flashcards):', saveError)
        // Still return generated data, but mark not saved
        return NextResponse.json({
          success: true,
          saved: false,
          data: flashcardData,
          message: `Generated ${flashcardData.total_generated} flashcards, but saving failed.`,
        })
      }

      return NextResponse.json({
        success: true,
        saved: true,
        data: { ...flashcardData, flashcards: saved as any },
        message: `Generated and saved ${flashcardData.total_generated} flashcards${subject ? ` for ${subject}` : ''}`,
      })

    } catch (error) {
      console.error('Error connecting to RAG API:', error)
      return NextResponse.json(
        { error: 'Cannot connect to RAG API. Please ensure the Python server is running on port 8000.' },
        { status: 503 }
      )
    }

  } catch (error) {
    console.error('Error generating flashcards:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
