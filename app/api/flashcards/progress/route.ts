import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { supabaseAdmin } from '@/lib/supabase'

interface ProgressBody {
  flashcard_id: string
  grade: 'correct' | 'incorrect'
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Authorization token required' }, { status: 401 })
    }

    const token = authHeader.substring(7)
    const jwtSecret = process.env.JWT_SECRET
    if (!jwtSecret) {
      return NextResponse.json({ error: 'JWT secret not configured' }, { status: 500 })
    }

    let decoded: any
    try {
      decoded = jwt.verify(token, jwtSecret)
    } catch (e) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const contentType = request.headers.get('content-type') || ''
    let body: ProgressBody
    try {
      if (contentType.includes('application/json')) {
        body = await request.json()
      } else if (contentType.includes('application/x-www-form-urlencoded')) {
        const form = await request.formData()
        body = {
          flashcard_id: String(form.get('flashcard_id')),
          grade: (String(form.get('grade')) as 'correct' | 'incorrect')
        }
      } else {
        body = await request.json()
      }
    } catch (e) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }

    const userId = (decoded as any).userId

    // Upsert progress row
    const now = new Date().toISOString()

    const { data: existing, error: existingErr } = await supabaseAdmin
      .from('flashcard_progress')
      .select('*')
      .eq('flashcard_id', body.flashcard_id)
      .eq('user_id', userId)
      .single()

    if (existingErr && existingErr.code !== 'PGRST116') {
      // PGRST116 = No rows found
      console.error('Fetch existing progress error:', existingErr)
    }

    const correct_inc = body.grade === 'correct' ? 1 : 0
    const incorrect_inc = body.grade === 'incorrect' ? 1 : 0

    if (existing) {
      const { data, error } = await supabaseAdmin
        .from('flashcard_progress')
        .update({
          correct_count: (existing.correct_count || 0) + correct_inc,
          incorrect_count: (existing.incorrect_count || 0) + incorrect_inc,
          last_reviewed_at: now,
        })
        .eq('flashcard_id', body.flashcard_id)
        .eq('user_id', userId)
        .select('*')
        .single()

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json({ success: true, data })
    } else {
      const { data, error } = await supabaseAdmin
        .from('flashcard_progress')
        .insert({
          flashcard_id: body.flashcard_id,
          user_id: userId,
          correct_count: correct_inc,
          incorrect_count: incorrect_inc,
          last_reviewed_at: now,
          created_at: now,
          updated_at: now,
        })
        .select('*')
        .single()

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json({ success: true, data })
    }
  } catch (e) {
    console.error('POST /api/flashcards/progress error:', e)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
