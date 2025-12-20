import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { supabaseAdmin } from '@/lib/supabase'

function verifyAuth(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { error: 'Authorization token required', status: 401 }
  }

  const token = authHeader.substring(7)
  const jwtSecret = process.env.JWT_SECRET
  if (!jwtSecret) {
    return { error: 'JWT secret not configured', status: 500 }
  }

  try {
    const decoded = jwt.verify(token, jwtSecret) as any
    return { decoded, userId: decoded.userId }
  } catch (error) {
    return { error: 'Invalid token', status: 401 }
  }
}

export async function GET(request: NextRequest) {
  try {
    const auth = verifyAuth(request)
    if ('error' in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const url = new URL(request.url)
    const subject = url.searchParams.get('subject')
    const limit = parseInt(url.searchParams.get('limit') || '100')
    const offset = parseInt(url.searchParams.get('offset') || '0')

    let query = supabaseAdmin
      .from('flashcards')
      .select('*')
      .eq('created_by', auth.userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (subject) {
      query = query.ilike('subject', `%${subject}%`)
    }

    const { data, error } = await query
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, flashcards: data || [], data })
  } catch (error) {
    console.error('GET /api/flashcards error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = verifyAuth(request)
    if ('error' in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const body = await request.json()
    const { id, question, answer, difficulty, subject, style } = body

    if (!id || !question || !answer) {
      return NextResponse.json(
        { error: 'Missing required fields: id, question, answer' },
        { status: 400 }
      )
    }

    // Verify ownership
    const { data: existing, error: checkError } = await supabaseAdmin
      .from('flashcards')
      .select('created_by')
      .eq('id', id)
      .single()

    if (checkError || !existing) {
      return NextResponse.json({ error: 'Flashcard not found' }, { status: 404 })
    }

    if (existing.created_by !== auth.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Update flashcard
    const { data, error } = await supabaseAdmin
      .from('flashcards')
      .update({
        question,
        answer,
        difficulty: difficulty ?? null,
        subject: subject ?? null,
        style: style ?? null,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('PUT /api/flashcards error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = verifyAuth(request)
    if ('error' in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const url = new URL(request.url)
    const id = url.searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Flashcard ID required' }, { status: 400 })
    }

    // Verify ownership before deleting
    const { data: existing, error: checkError } = await supabaseAdmin
      .from('flashcards')
      .select('created_by')
      .eq('id', id)
      .single()

    if (checkError || !existing) {
      return NextResponse.json({ error: 'Flashcard not found' }, { status: 404 })
    }

    if (existing.created_by !== auth.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const { error } = await supabaseAdmin
      .from('flashcards')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Flashcard deleted' })
  } catch (error) {
    console.error('DELETE /api/flashcards error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
