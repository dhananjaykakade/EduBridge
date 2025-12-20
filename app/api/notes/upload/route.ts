import { NextRequest, NextResponse } from 'next/server'
import { supabase,supabaseAdmin } from '@/lib/supabase'
import jwt from 'jsonwebtoken'

interface UploadNoteRequest {
  title: string
  subject: string
  description?: string
  file_url: string
  file_size: number
  file_type: string
  pages: number
  author: string
  user_id: string
  tags?: string[]
  thumbnail_url?: string
}

export async function POST(request: NextRequest) {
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
    console.log("Received token:", token)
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

    // Check if user is a teacher or student
    if (decodedToken.role !== 'teacher' && decodedToken.role !== 'student') {
      return NextResponse.json(
        { error: 'Unauthorized. Teacher or Student access required.' },
        { status: 401 }
      )
    }

    // Parse request body
    const body: UploadNoteRequest = await request.json()
    const { 
      title, 
      subject, 
      description, 
      file_url, 
      file_size, 
      file_type, 
      pages, 
      author, 
      user_id, 
      tags, 
      thumbnail_url 
    } = body

    // Validate required fields
    if (!title || !subject || !file_url || !author || !user_id) {
      return NextResponse.json(
        { error: 'Title, subject, file URL, author, and user ID are required' },
        { status: 400 }
      )
    }

    
    // Verify the user exists and is a teacher
    const { data: user, error: userError } = await supabaseAdmin
      .from('users')
      .select('id, email, full_name, role, anonymous_name, subjects, email_verified, is_active, created_at')
      .eq('id', user_id)
  .maybeSingle();

      console.log("User fetch error:", userError, "User data:", user, decodedToken.userId, decodedToken.role, user_id, user?.role)

    if (userError || !user || (user.role !== 'teacher' && user.role !== 'student')) {
      return NextResponse.json(
        { error: 'Invalid user or user is not authorized to upload notes' },
        { status: 400 }
      )
    }

    // Save to Supabase
    const { data: newNote, error: insertError } = await supabaseAdmin
      .from('notes')
      .insert({
        title,
        subject,
        description: description || '',
        file_url,
        file_size: file_size || 0,
        file_type: file_type || 'pdf',
        pages: pages || 0,
        author: author || user.full_name,
        uploaded_by: user_id,
        tags: tags || [],
        thumbnail_url: thumbnail_url || null,
        downloads: 0,
        views: 0,
        rating: 0,
        featured: false,
        is_public: true,
      })
      .select(`
        *,
        user:uploaded_by (id, full_name, anonymous_name)
      `)
      .single()

    if (insertError) {
      console.error('Error inserting note:', insertError)
      return NextResponse.json(
        { error: 'Failed to save note to database' },
        { status: 500 }
      )
    }

    // Call RAG API to ingest the uploaded document
    try {
      const ragResponse = await fetch('http://127.0.0.1:8000/ingest/url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          urls: [file_url]
        }),
      })

      if (!ragResponse.ok) {
        console.error('RAG API call failed:', ragResponse.status, ragResponse.statusText)
        // Don't fail the entire upload if RAG ingestion fails
        // Just log the error and continue
      } else {
        console.log('Successfully ingested document into RAG system:', file_url)
      }
    } catch (ragError) {
      console.error('Error calling RAG API:', ragError)
      // Don't fail the entire upload if RAG ingestion fails
    }

    return NextResponse.json(newNote, { status: 201 })
  } catch (error) {
    console.error('Error uploading note:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}