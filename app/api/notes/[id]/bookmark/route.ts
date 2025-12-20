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

    // Check if already bookmarked
    const { data: existingBookmark } = await supabase
      .from('note_bookmarks')
      .select('id')
      .eq('note_id', noteId)
      .eq('user_id', decodedToken.userId)
      .single()

    if (existingBookmark) {
      // Remove bookmark
      const { error: deleteError } = await supabase
        .from('note_bookmarks')
        .delete()
        .eq('id', existingBookmark.id)

      if (deleteError) {
        return NextResponse.json(
          { error: 'Failed to remove bookmark' },
          { status: 500 }
        )
      }

      return NextResponse.json({ bookmarked: false, message: 'Bookmark removed' })
    } else {
      // Add bookmark
      const { error: insertError } = await supabase
        .from('note_bookmarks')
        .insert({
          note_id: noteId,
          user_id: decodedToken.userId
        })

      if (insertError) {
        return NextResponse.json(
          { error: 'Failed to add bookmark' },
          { status: 500 }
        )
      }

      return NextResponse.json({ bookmarked: true, message: 'Bookmark added' })
    }
  } catch (error) {
    console.error('Error bookmarking note:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}