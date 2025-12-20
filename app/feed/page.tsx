"use client"
import { useState, useEffect, useRef, useCallback } from "react"
import { MobileNav } from "@/components/mobile-nav"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Brain, 
  Loader2, 
  RefreshCw,
  Sparkles,
  BookOpen,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

interface Flashcard {
  id: string
  question: string
  answer: string
  subject: string
  difficulty: string
  style: string
  source: string
  chunk_index: number
  user_id: string
  created_at: string
}

export default function FeedPage() {
  const { user } = useAuth()
  const [cards, setCards] = useState<Flashcard[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(1)
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set())
  const [masteredCards, setMasteredCards] = useState<Set<string>>(new Set())
  const observerTarget = useRef<HTMLDivElement>(null)

  const CARDS_PER_PAGE = 10

  // Fetch flashcards
  const fetchCards = async (pageNum: number) => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) return

      const offset = (pageNum - 1) * CARDS_PER_PAGE
      const response = await fetch(`/api/flashcards/feed?limit=${CARDS_PER_PAGE}&offset=${offset}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.flashcards && Array.isArray(data.flashcards)) {
          if (data.flashcards.length < CARDS_PER_PAGE) {
            setHasMore(false)
          }
          
          if (pageNum === 1) {
            setCards(data.flashcards)
          } else {
            // Filter out duplicates by checking existing card IDs
            setCards(prev => {
              const existingIds = new Set(prev.map(card => card.id))
              const newCards = data.flashcards.filter((card: Flashcard) => !existingIds.has(card.id))
              return [...prev, ...newCards]
            })
          }
        }
      }
    } catch (error) {
      console.error('Error fetching cards:', error)
    } finally {
      if (pageNum === 1) {
        setLoading(false)
      } else {
        setLoadingMore(false)
      }
    }
  }

  // Initial load
  useEffect(() => {
    if (user) {
      fetchCards(1)
    }
  }, [user])

  // Infinite scroll observer
  useEffect(() => {
    if (!user || loading) return

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          setLoadingMore(true)
          setPage(prevPage => {
            const nextPage = prevPage + 1
            fetchCards(nextPage)
            return nextPage
          })
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    )

    const currentTarget = observerTarget.current
    if (currentTarget) {
      observer.observe(currentTarget)
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget)
      }
    }
  }, [hasMore, loadingMore, user, loading])

  const toggleFlip = (cardId: string) => {
    setFlippedCards(prev => {
      const newSet = new Set(prev)
      if (newSet.has(cardId)) {
        newSet.delete(cardId)
      } else {
        newSet.add(cardId)
      }
      return newSet
    })
  }

  const markMastered = async (cardId: string, mastered: boolean) => {
    setMasteredCards(prev => {
      const newSet = new Set(prev)
      if (mastered) {
        newSet.add(cardId)
      } else {
        newSet.delete(cardId)
      }
      return newSet
    })

    // Save to API
    const token = localStorage.getItem('auth_token')
    if (token) {
      try {
        await fetch('/api/flashcards/progress', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ 
            flashcard_id: cardId, 
            grade: mastered ? 'correct' : 'incorrect'
          })
        })
      } catch (e) {
        console.error('Progress save error:', e)
      }
    }
  }

  const refresh = () => {
    setPage(1)
    setHasMore(true)
    setLoading(true)
    setCards([])
    fetchCards(1)
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Please log in to view flashcards</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-8">
      <MobileNav />
      
      <div className="max-w-2xl mx-auto px-3 md:px-4 pt-4 md:pt-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 md:mb-6 sticky top-0 bg-background/95 backdrop-blur-sm z-10 py-3 md:py-4 -mx-3 md:-mx-0 px-3 md:px-0">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="h-10 w-10 md:h-12 md:w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5 md:h-6 md:w-6 text-primary" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl md:text-2xl font-heading font-bold truncate">Flashcard Feed</h1>
              <p className="text-xs md:text-sm text-muted-foreground">
                {cards.length} cards
              </p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>

        {/* Loading state */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading your flashcards...</p>
          </div>
        ) : cards.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-12 text-center">
              <Brain className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Flashcards Yet</h3>
              <p className="text-muted-foreground mb-4">
                Generate your first flashcards to start learning!
              </p>
              <Button onClick={() => window.location.href = '/flashcards'}>
                <Sparkles className="h-4 w-4 mr-2" />
                Create Flashcards
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Flashcard Feed */}
            <div className="space-y-4 md:space-y-6">
              {cards.map((card, index) => {
                const isFlipped = flippedCards.has(card.id)
                const isMastered = masteredCards.has(card.id)
                
                return (
                  <Card 
                    key={card.id}
                    className={`border-2 transition-all duration-300 ${
                      isMastered 
                        ? 'border-chart-2/40 bg-chart-2/5' 
                        : 'border-primary/20 hover:border-primary/40'
                    }`}
                  >
                    <CardContent className="p-4 md:p-6">
                      {/* Card Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="default" className="text-xs">
                            {card.style === 'did_you_know' ? '💡 Did You Know?' : '❓ Question'}
                          </Badge>
                          {card.subject && (
                            <Badge variant="secondary" className="text-xs">
                              {card.subject}
                            </Badge>
                          )}
                          {card.difficulty && (
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${
                                card.difficulty === 'hard' ? 'border-destructive/50 text-destructive' :
                                card.difficulty === 'medium' ? 'border-chart-4/50 text-chart-4' :
                                'border-chart-2/50 text-chart-2'
                              }`}
                            >
                              {card.difficulty}
                            </Badge>
                          )}
                          {isMastered && (
                            <Badge className="text-xs bg-chart-2/20 text-chart-2 border-chart-2/30">
                              ✓ Mastered
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">#{index + 1}</span>
                      </div>

                      {/* Question */}
                      <div className="mb-4">
                        <p className="text-base md:text-lg lg:text-xl font-medium leading-relaxed">
                          {card.question}
                        </p>
                      </div>

                      {/* Answer (revealed) */}
                      {isFlipped && (
                        <div className="mb-4 p-4 rounded-lg bg-accent/50 border border-primary/20 animate-in fade-in slide-in-from-top-2 duration-300">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="secondary" className="text-xs bg-chart-2/20 text-chart-2 border-chart-2/30">
                              ✓ Answer
                            </Badge>
                          </div>
                          <p className="text-base leading-relaxed">
                            {card.answer}
                          </p>
                          {card.source && (
                            <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border break-words overflow-hidden">
                              Source: Chunk {card.chunk_index} • <span className="break-all">{card.source}</span>
                            </p>
                          )}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2 mt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleFlip(card.id)}
                          className="flex-1 w-full md:w-auto"
                        >
                          {isFlipped ? (
                            <>
                              <EyeOff className="h-4 w-4 mr-2" />
                              <span className="hidden sm:inline">Hide Answer</span>
                              <span className="sm:hidden">Hide</span>
                            </>
                          ) : (
                            <>
                              <Eye className="h-4 w-4 mr-2" />
                              <span className="hidden sm:inline">Reveal Answer</span>
                              <span className="sm:hidden">Reveal</span>
                            </>
                          )}
                        </Button>

                        {isFlipped && (
                          <div className="flex gap-2 w-full md:w-auto">
                            <Button
                              size="sm"
                              onClick={() => markMastered(card.id, true)}
                              disabled={isMastered}
                              className="bg-chart-2 hover:bg-chart-2/90 text-white flex-1 md:flex-initial"
                            >
                              <CheckCircle2 className="h-4 w-4 mr-1 md:mr-2" />
                              <span className="hidden sm:inline">Got It</span>
                              <span className="sm:hidden">✓</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => markMastered(card.id, false)}
                              className="flex-1 md:flex-initial"
                            >
                              <XCircle className="h-4 w-4 mr-1 md:mr-2" />
                              <span className="hidden sm:inline">Review</span>
                              <span className="sm:hidden">✗</span>
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Loading more indicator */}
            {loadingMore && (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}

            {/* Intersection observer target */}
            <div ref={observerTarget} className="h-4" />

            {/* End of feed */}
            {!hasMore && cards.length > 0 && (
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground font-medium">You've reached the end!</p>
                <p className="text-sm text-muted-foreground">
                  {masteredCards.size} cards mastered • Great job! 🎉
                </p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={refresh}
                  className="mt-4"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Feed
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
