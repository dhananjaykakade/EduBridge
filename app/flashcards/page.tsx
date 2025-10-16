"use client"
import { useState, useEffect } from "react"
import { MobileNav } from "@/components/mobile-nav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Brain, Play, Plus, RotateCcw, Trophy, Loader2, Sparkles } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { FlashcardViewer } from "@/components/FlashcardViewer"
import { useFlashcards } from "@/hooks/useFlashcards"

interface Flashcard {
  id: string
  question: string
  answer: string
  source: string
  chunk_index: number
  style: string
}

interface FlashcardSet {
  id: string
  title: string
  subject: string
  cards: number
  completed: number
  accuracy: number
  lastStudied: string
  flashcards?: Flashcard[]
  isGenerated?: boolean
}

export default function FlashcardsPage() {
  const { user } = useAuth()
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedSets, setGeneratedSets] = useState<FlashcardSet[]>([])
  const [subject, setSubject] = useState("")
  const [count, setCount] = useState(10)
  const [style, setStyle] = useState<'question_answer' | 'did_you_know'>('question_answer')
  const [viewingFlashcards, setViewingFlashcards] = useState<FlashcardSet | null>(null)
  const { cards: savedCards, loading: savedLoading, error: savedError, refetch } = useFlashcards(subject || undefined)
  
  const staticFlashcardSets = [
    {
      id: "1",
      title: "Algebra Fundamentals",
      subject: "Mathematics",
      cards: 25,
      completed: 18,
      accuracy: 85,
      lastStudied: "2 hours ago",
    },
    {
      id: "2",
      title: "Periodic Table Elements",
      subject: "Chemistry",
      cards: 40,
      completed: 32,
      accuracy: 92,
      lastStudied: "1 day ago",
    },
    {
      id: "3",
      title: "Human Body Systems",
      subject: "Biology",
      cards: 30,
      completed: 15,
      accuracy: 78,
      lastStudied: "3 days ago",
    },
  ]

  const allFlashcardSets = [...staticFlashcardSets, ...generatedSets]

  const generateFlashcards = async () => {
    if (!user) return
    
    setIsGenerating(true)
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch('/api/flashcards/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          subject: subject || undefined,
          count,
          style
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate flashcards')
      }

      const result = await response.json()
      const flashcards = result.data.flashcards

      if (flashcards.length > 0) {
        const newSet: FlashcardSet = {
          id: `generated-${Date.now()}`,
          title: `${style === 'did_you_know' ? 'Did You Know' : 'Study Cards'} - ${subject || 'General'}`,
          subject: subject || 'General',
          cards: flashcards.length,
          completed: 0,
          accuracy: 0,
          lastStudied: 'Just created',
          flashcards,
          isGenerated: true
        }
        
        setGeneratedSets(prev => [newSet, ...prev])
        setSubject('')
        // refresh saved cards from DB (API persists them)
        refetch()
      }
    } catch (error) {
      console.error('Error generating flashcards:', error)
      alert('Failed to generate flashcards. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const achievements = [
    { title: "Study Streak", value: "7 days", icon: Trophy },
    { title: "Cards Mastered", value: "156", icon: Brain },
    { title: "Perfect Scores", value: "12", icon: RotateCcw },
  ]

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <div className="max-w-4xl mx-auto p-4 pt-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-heading font-bold">Flashcards</h1>
            <p className="text-muted-foreground">Master concepts with spaced repetition</p>
          </div>
        </div>

        {/* RAG Flashcard Generator */}
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5 mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Generate AI Flashcards from Your Notes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Subject (Optional)</label>
                <Input
                  placeholder="e.g., Mathematics, Physics"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={isGenerating}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Number of Cards</label>
                <Select value={count.toString()} onValueChange={(value) => setCount(parseInt(value))} disabled={isGenerating}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 cards</SelectItem>
                    <SelectItem value="10">10 cards</SelectItem>
                    <SelectItem value="15">15 cards</SelectItem>
                    <SelectItem value="20">20 cards</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Style</label>
                <Select value={style} onValueChange={(value: 'question_answer' | 'did_you_know') => setStyle(value)} disabled={isGenerating}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="question_answer">Question & Answer</SelectItem>
                    <SelectItem value="did_you_know">Did You Know?</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button 
              onClick={generateFlashcards} 
              disabled={isGenerating}
              className="w-full md:w-auto"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Flashcards
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Saved Flashcards from Database */}
        <Card className="border-primary/20 bg-secondary/10 mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Your Saved Flashcards {subject ? `(filtered by "${subject}")` : ''}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {savedError && (
              <div className="text-sm text-destructive">{savedError}</div>
            )}
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                {savedLoading ? 'Loading…' : `${savedCards.length} cards saved`}
              </div>
              <Button
                size="sm"
                variant="outline"
                disabled={savedLoading || savedCards.length === 0}
                onClick={() => {
                  const mapped = savedCards.map((c) => ({
                    id: c.id,
                    question: c.question,
                    answer: c.answer,
                    source: c.source || 'N/A',
                    chunk_index: c.chunk_index ?? 0,
                    style: (c.style as string) || 'question_answer',
                  }))
                  const set: FlashcardSet = {
                    id: `saved-${Date.now()}`,
                    title: `Saved Cards ${subject ? `- ${subject}` : ''}`,
                    subject: subject || 'General',
                    cards: mapped.length,
                    completed: 0,
                    accuracy: 0,
                    lastStudied: 'Recently',
                    flashcards: mapped,
                    isGenerated: false,
                  }
                  setViewingFlashcards(set)
                }}
              >
                View Saved
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Achievements */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {achievements.map((achievement, index) => {
            const Icon = achievement.icon
            return (
              <Card key={index} className="border-border">
                <CardContent className="p-4 text-center">
                  <Icon className="h-6 w-6 text-primary mx-auto mb-2" />
                  <div className="text-lg font-bold">{achievement.value}</div>
                  <div className="text-xs text-muted-foreground">{achievement.title}</div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Quick Practice */}
        <Card className="border-primary/20 bg-primary/5 mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading font-semibold text-lg mb-1">Ready for a quick review?</h3>
                <p className="text-muted-foreground text-sm">Practice cards that need attention</p>
              </div>
              <Button className="bg-primary hover:bg-primary/90">
                <Play className="mr-2 h-4 w-4" />
                Start Review
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Flashcard Sets */}
        <div>
          <h2 className="text-lg font-heading font-semibold mb-4">Your Flashcard Sets</h2>
          <div className="space-y-4">
            {allFlashcardSets.map((set: FlashcardSet) => (
              <Card key={set.id} className="border-border hover:border-primary/30 transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg font-heading flex items-center gap-2">
                        {set.title}
                        {set.isGenerated && (
                          <Badge variant="secondary" className="text-xs">
                            <Sparkles className="h-3 w-3 mr-1" />
                            AI Generated
                          </Badge>
                        )}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {set.subject}
                        </Badge>
                        <span className="text-sm text-muted-foreground">{set.cards} cards</span>
                      </div>
                    </div>
                    <Brain className="h-6 w-6 text-primary" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Progress */}
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Progress</span>
                        <span>
                          {set.completed}/{set.cards} cards
                        </span>
                      </div>
                      <Progress value={(set.completed / set.cards) * 100} className="h-2" />
                    </div>

                    {/* Stats */}
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-4">
                        <span className="text-muted-foreground">Accuracy: {set.accuracy}%</span>
                        <span className="text-muted-foreground">Last studied: {set.lastStudied}</span>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setViewingFlashcards(set)}
                        disabled={set.isGenerated && (!set.flashcards || set.flashcards.length === 0)}
                      >
                        <Play className="mr-2 h-4 w-4" />
                        {set.isGenerated ? 'View Cards' : 'Study'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <MobileNav />
      
      {/* Flashcard Viewer Modal */}
      {viewingFlashcards && viewingFlashcards.flashcards && (
        <FlashcardViewer
          flashcards={viewingFlashcards.flashcards}
          title={viewingFlashcards.title}
          onClose={() => setViewingFlashcards(null)}
        />
      )}
    </div>
  )
}
