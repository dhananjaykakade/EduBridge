import { NextRequest, NextResponse } from 'next/server'
import { supabase,supabaseAdmin } from '@/lib/supabase'
import jwt from 'jsonwebtoken'

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')
    const skip = (page - 1) * limit

    // Get user's bookmarks with note details
    const { data: bookmarks, error, count } = await supabaseAdmin
      .from('note_bookmarks')
      .select(`
        id,
        created_at,
        note:note_id (
          id,
          title,
          subject,
          description,
          file_url,
          file_size,
          pages,
          author,
          downloads,
          views,
          rating,
          thumbnail_url,
          created_at,
          user:uploaded_by (id, full_name, anonymous_name)
        )
      `, { count: 'exact' })
      .eq('user_id', decodedToken.userId)
      .order('created_at', { ascending: false })
      .range(skip, skip + limit - 1)

    if (error) {
      console.error('Error fetching bookmarks:', error)
      return NextResponse.json(
        { error: 'Failed to fetch bookmarks' },
        { status: 500 }
      )
    }

    // Extract notes from bookmarks
    const notes = bookmarks?.map(b => b.note) || []

    return NextResponse.json({
      notes,
      pagination: {
        page,
        limit,
        total: count || 0,
        pages: Math.ceil((count || 0) / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching bookmarks:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}