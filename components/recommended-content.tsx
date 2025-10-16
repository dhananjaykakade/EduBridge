"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Lightbulb, BookOpen, Zap, Star, Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/contexts/AuthContext"

interface Note {
  id: string
  title: string
  subject: string
  content?: string
  file_url?: string
  rating?: number
  created_at: string
  uploader: {
    full_name: string
    role: string
  }
}

export function RecommendedContent() {
  const { user } = useAuth()
  const [notes, setNotes] = useState<Note[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchRecommendedNotes() {
      if (!user) return

      try {
        setIsLoading(true)
        setError(null)

        // Get user's subjects for personalized recommendations
        const userSubjects = user.subjects || []
        
        // Fetch notes from subjects the user is studying, uploaded by teachers
        const { data, error } = await supabase
          .from('notes')
          .select(`
            id,
            title,
            subject,
            content,
            file_url,
            rating,
            created_at,
            uploader:users!uploader_id(full_name, role)
          `)
          .in('subject', userSubjects.length > 0 ? userSubjects : ['Mathematics', 'Physics', 'Chemistry'])
          .eq('users.role', 'teacher')
          .order('rating', { ascending: false, nullsFirst: false })
          .order('created_at', { ascending: false })
          .limit(6)

        if (error) {
          console.error('Error fetching notes:', error)
          setError('Failed to load recommended content')
          return
        }

        // Map the data to match our Note interface
        const mappedNotes = (data || []).map(note => ({
          ...note,
          uploader: Array.isArray(note.uploader) ? note.uploader[0] : note.uploader
        }))
        setNotes(mappedNotes)
      } catch (err) {
        console.error('Error in fetchRecommendedNotes:', err)
        setError('Failed to load recommended content')
      } finally {
        setIsLoading(false)
      }
    }

    fetchRecommendedNotes()
  }, [user])

  // Fallback recommendations if no real notes are available
  const fallbackRecommendations = [
    {
      id: "fallback-1",
      title: "Getting Started with Mathematics",
      subject: "Mathematics",
      uploader: { full_name: "System", role: "teacher" },
      rating: 4.5,
      created_at: new Date().toISOString()
    },
    {
      id: "fallback-2", 
      title: "Basic Physics Concepts",
      subject: "Physics",
      uploader: { full_name: "System", role: "teacher" },
      rating: 4.3,
      created_at: new Date().toISOString()
    }
  ]

  const displayNotes = notes.length > 0 ? notes : fallbackRecommendations

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="text-lg font-heading flex items-center">
          <Lightbulb className="mr-2 h-5 w-5 text-yellow-500" />
          Recommended for You
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="ml-2 text-sm text-muted-foreground">Loading recommendations...</span>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
        ) : displayNotes.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">No recommendations available</p>
          </div>
        ) : (
          displayNotes.map((item) => (
            <div key={item.id} className="p-3 rounded-lg border border-border bg-card/50">
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-full bg-background border border-border">
                  <BookOpen className="h-4 w-4 text-green-500" />
                </div>
                <div className="flex-1 space-y-2">
                  <div>
                    <h4 className="font-medium text-foreground text-sm">{item.title}</h4>
                    <p className="text-xs text-muted-foreground">by {item.uploader.full_name}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-xs">
                        {item.subject}
                      </Badge>
                      {item.rating && (
                        <div className="flex items-center space-x-1">
                          <Star className="h-3 w-3 text-yellow-500 fill-current" />
                          <span className="text-xs text-muted-foreground">{item.rating.toFixed(1)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="w-full bg-transparent">
                    Access
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
