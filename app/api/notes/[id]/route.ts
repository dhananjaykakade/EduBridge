import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const noteId = params.id

    // Get the note with user information
    const { data: note, error } = await supabase
      .from('notes')
      .select(`
        *,
        user:uploaded_by (id, full_name, anonymous_name, avatar_url),
        ratings:note_ratings (rating, user_id)
      `)
      .eq('id', noteId)
      .eq('is_public', true)
      .single()

    if (error || !note) {
      return NextResponse.json(
        { error: 'Note not found' },
        { status: 404 }
      )
    }

    // Calculate average rating
    const ratings = note.ratings || []
    const avgRating = ratings.length > 0 
      ? ratings.reduce((sum: number, r: any) => sum + r.rating, 0) / ratings.length 
      : 0

    // Increment view count
    await supabase
      .from('notes')
      .update({ views: (note.views || 0) + 1 })
      .eq('id', noteId)

    // Prepare response (remove ratings array)
    const { ratings: _, ...noteData } = note
    const responseData = {
      ...noteData,
      rating: parseFloat(avgRating.toFixed(1)),
      total_ratings: ratings.length
    }

    return NextResponse.json(responseData)
  } catch (error) {
    console.error('Error fetching note:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}