import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import jwt from 'jsonwebtoken'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get the authorization header
    const authHeader = request.headers.get('Authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authorization token required' },
        { status: 401 }
      )
    }

    // Verify the JWT token
    const token = authHeader.substring(7)
    let decodedToken
    try {
      decodedToken = jwt.verify(token, process.env.JWT_SECRET!) as {
        userId: string
        email: string
        role: string
      }
    } catch (jwtError) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      )
    }

    const noteId = params.id
    const { rating } = await request.json()

    // Validate rating
    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be between 1 and 5' },
        { status: 400 }
      )
    }

    // Check if note exists
    const { data: note, error: noteError } = await supabase
      .from('notes')
      .select('id')
      .eq('id', noteId)
      .single()

    if (noteError || !note) {
      return NextResponse.json(
        { error: 'Note not found' },
        { status: 404 }
      )
    }

    // Upsert rating (update if exists, insert if not)
    const { error: ratingError } = await supabase
      .from('note_ratings')
      .upsert({
        note_id: noteId,
        user_id: decodedToken.userId,
        rating: Math.round(rating),
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'note_id,user_id'
      })

    if (ratingError) {
      console.error('Error saving rating:', ratingError)
      return NextResponse.json(
        { error: 'Failed to save rating' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, message: 'Rating saved successfully' })
  } catch (error) {
    console.error('Error rating note:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}