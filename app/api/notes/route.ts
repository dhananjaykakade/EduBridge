import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const subject = searchParams.get('subject')
    const search = searchParams.get('search')
    const tag = searchParams.get('tag')
    const author = searchParams.get('author')
    const sortBy = searchParams.get('sortBy') || 'created_at'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')
    const skip = (page - 1) * limit
    const featured = searchParams.get('featured') === 'true'

    // Build the Supabase query
    let query = supabase
      .from('notes')
      .select(`
        *,
        user:uploaded_by (id, full_name, anonymous_name),
        ratings:note_ratings (rating)
      `, { count: 'exact' })
      .eq('is_public', true)

    // Apply filters
    if (subject && subject !== 'All') {
      query = query.eq('subject', subject)
    }

    if (search) {
      query = query.or(`title.ilike.%${search}%,subject.ilike.%${search}%,author.ilike.%${search}%,description.ilike.%${search}%`)
    }

    if (tag) {
      query = query.contains('tags', [tag])
    }

    if (author) {
      query = query.eq('author', author)
    }

    if (featured) {
      query = query.eq('featured', true)
    }

    // Apply sorting
    const validSortColumns = ['created_at', 'title', 'downloads', 'views', 'rating']
    const validSortOrders = ['asc', 'desc']
    
    const sortColumn = validSortColumns.includes(sortBy) ? sortBy : 'created_at'
    const sortDirection = validSortOrders.includes(sortOrder) ? sortOrder : 'desc'
    
    query = query.order(sortColumn, { ascending: sortDirection === 'asc' })

    // Apply pagination
    const { data: notes, error, count } = await query
      .range(skip, skip + limit - 1)

    if (error) {
      console.error('Error fetching notes:', error)
      return NextResponse.json(
        { error: 'Failed to fetch notes' },
        { status: 500 }
      )
    }

    // Calculate average ratings
    const notesWithAvgRating = notes?.map(note => {
      const ratings = note.ratings || []
      const avgRating = ratings.length > 0 
        ? ratings.reduce((sum: number, r: any) => sum + r.rating, 0) / ratings.length 
        : 0
      
      return {
        ...note,
        rating: parseFloat(avgRating.toFixed(1)),
        ratings: undefined // Remove the ratings array from response
      }
    }) || []

    return NextResponse.json({
      notes: notesWithAvgRating,
      pagination: {
        page,
        limit,
        total: count || 0,
        pages: Math.ceil((count || 0) / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching notes:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}