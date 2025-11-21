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
    const limit = parseInt(url.searchParams.get('limit') || '100')
    const offset = parseInt(url.searchParams.get('offset') || '0')

    // Get ALL flashcards from all users, not filtered by created_by
    const { data, error } = await supabaseAdmin
      .from('flashcards')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, flashcards: data || [], data })
  } catch (error) {
    console.error('GET /api/flashcards/feed error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
