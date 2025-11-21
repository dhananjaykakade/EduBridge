"use client"
import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw, 
  X,
  CheckCircle2,
  XCircle,
  Sparkles,
  BookOpen,
  Trophy,
  ArrowRight
} from "lucide-react"

interface Flashcard {
  id: string
  question: string
  answer: string
  source: string
  chunk_index: number
  style: string
}

interface FlashcardViewerProps {
  flashcards: Flashcard[]
  title: string
  onClose: () => void
}

export function FlashcardViewer({ flashcards, title, onClose }: FlashcardViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [completedCards, setCompletedCards] = useState<Set<number>>(new Set())
  const [correctCards, setCorrectCards] = useState<Set<number>>(new Set())
  const [submitting, setSubmitting] = useState(false)

  // Prevent body scroll when viewer is open
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [])

  const currentCard = flashcards[currentIndex]
  const progress = (completedCards.size / flashcards.length) * 100
  const accuracy = completedCards.size > 0 ? (correctCards.size / completedCards.size) * 100 : 0

  const nextCard = () => {
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setIsFlipped(false)
    }
  }

  const prevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
      setIsFlipped(false)
    }
  }

  const flipCard = () => {
    setIsFlipped(!isFlipped)
  }

  const gradeCurrent = async (grade: 'correct' | 'incorrect') => {
    const card = flashcards[currentIndex]
    if (!card) return
    
    try {
      setSubmitting(true)
      
      // Update local state
      setCompletedCards(prev => new Set([...prev, currentIndex]))
      if (grade === 'correct') {
        setCorrectCards(prev => new Set([...prev, currentIndex]))
      }

      // Save to API
      const token = localStorage.getItem('auth_token')
      if (token) {
        await fetch('/api/flashcards/progress', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ flashcard_id: card.id, grade })
        })
      }

      // Auto-advance after a short delay (unless it's the last card)
      setTimeout(() => {
        if (currentIndex < flashcards.length - 1) {
          setCurrentIndex(i => i + 1)
          setIsFlipped(false)
        } else {
          // Last card - flip back to show completion
          setIsFlipped(false)
        }
      }, 400)
    } catch (e) {
      console.error('Progress save error:', e)
    } finally {
      setSubmitting(false)
    }
  }

  const resetProgress = () => {
    setCompletedCards(new Set())
    setCorrectCards(new Set())
    setCurrentIndex(0)
    setIsFlipped(false)
  }

  if (!currentCard) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-lg mb-4">No flashcards available</p>
            <Button onClick={onClose}>Close</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-background/95 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200 overflow-y-auto">
      <div className="w-full max-w-4xl my-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 px-1">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">{title}</h2>
              <p className="text-sm text-muted-foreground">
                Card {currentIndex + 1} of {flashcards.length}
              </p>
            </div>
          </div>
          
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose}
            className="text-foreground hover:bg-accent rounded-full h-10 w-10"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Stats Bar */}
        <div className="bg-card/80 backdrop-blur-xl rounded-xl p-3 mb-6 border border-border">
          <div className="flex items-center justify-around text-center">
            <div>
              <p className="text-lg font-semibold text-foreground">{completedCards.size}</p>
              <p className="text-[11px] text-muted-foreground">Completed</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-chart-2">{correctCards.size}</p>
              <p className="text-[11px] text-muted-foreground">Correct</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-primary">{Math.round(accuracy)}%</p>
              <p className="text-[11px] text-muted-foreground">Accuracy</p>
            </div>
          </div>

          <Progress value={progress} className="mt-3 h-2 bg-muted" />
        </div>

        {/* Flashcard */}
        {completedCards.size < flashcards.length && (
        <div className="perspective-1000 mb-6">
          <div 
            className={`relative w-full rounded-2xl transition-transform duration-700 ease-out transform-style-3d cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/50 ${
              isFlipped ? '[transform:rotateY(180deg)]' : ''
            }`}
            onClick={() => !submitting && flipCard()}
            style={{ transformStyle: 'preserve-3d' }}
            tabIndex={0}
          >
            {/* Front (Question) */}
            <Card 
              className={`min-h-[320px] md:min-h-[360px] border-2 border-primary/20 bg-card backdrop-blur-xl shadow-xl rounded-2xl ${
                isFlipped ? 'invisible' : 'visible'
              }`}
              style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
            >
              <CardContent className="p-6 h-full flex flex-col justify-center">
                <div className="mb-6 flex items-center gap-2">
                  <Badge variant="default" className="text-xs">
                    {currentCard.style === 'did_you_know' ? '💡 Did You Know?' : '❓ Question'}
                  </Badge>
                  {completedCards.has(currentIndex) && (
                    <Badge 
                      variant="secondary" 
                      className={correctCards.has(currentIndex) ? 'bg-chart-2/20 text-chart-2 border-chart-2/30' : 'bg-destructive/20 text-destructive border-destructive/30'}
                    >
                      {correctCards.has(currentIndex) ? '✓ Correct' : '✗ Incorrect'}
                    </Badge>
                  )}
                </div>
                
                <div className="flex-1 flex items-center justify-center">
                  <p className="text-xl md:text-2xl font-medium text-center leading-relaxed">
                    {currentCard.question}
                  </p>
                </div>

                <div className="mt-6 text-center">
                  <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    Tap to reveal answer
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Back (Answer) */}
            <Card 
              className={`absolute inset-0 min-h-[320px] md:min-h-[360px] border-2 border-primary/30 bg-card backdrop-blur-xl shadow-xl rounded-2xl ${
                isFlipped ? 'visible' : 'invisible'
              }`}
              style={{ 
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)'
              }}
            >
              <CardContent className="p-6 h-full flex flex-col justify-center">
                <div className="mb-6">
                  <Badge variant="secondary" className="text-xs bg-chart-2/20 text-chart-2 border-chart-2/30">
                    ✓ Answer
                  </Badge>
                </div>
                
                <div className="flex-1 flex items-center justify-center">
                  <p className="text-base sm:text-lg md:text-xl leading-relaxed">
                    {currentCard.answer}
                  </p>
                </div>

                <div className="mt-6 pt-6 border-t border-white/10">
                  <p className="text-xs text-muted-foreground">
                    Source: Chunk {currentCard.chunk_index} • {currentCard.source}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        )}

        {/* Controls */}
        {completedCards.size < flashcards.length && (
        <div className="bg-card/80 backdrop-blur-xl rounded-xl p-5 shadow-lg border border-border">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Navigation */}
            <Button
              variant="ghost"
              onClick={prevCard}
              disabled={currentIndex === 0}
              className="gap-2 w-full md:w-auto hover:bg-accent"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            {/* Grading (shown when flipped) */}
            {isFlipped && !completedCards.has(currentIndex) && (
              <div className="flex gap-3 w-full md:w-auto">
                <Button
                  onClick={() => gradeCurrent('correct')}
                  disabled={submitting}
                  className="gap-2 flex-1 md:flex-none bg-chart-2 hover:bg-chart-2/90 text-white h-11 px-6"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  Correct
                </Button>
                <Button
                  onClick={() => gradeCurrent('incorrect')}
                  disabled={submitting}
                  variant="destructive"
                  className="gap-2 flex-1 md:flex-none h-11 px-6"
                >
                  <XCircle className="h-5 w-5" />
                  Incorrect
                </Button>
              </div>
            )}

            {/* Reset */}
            {!isFlipped && completedCards.size > 0 && (
              <Button
                variant="secondary"
                size="sm"
                onClick={resetProgress}
                className="gap-2 bg-accent hover:bg-accent/80"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Progress
              </Button>
            )}

            <Button
              variant="ghost"
              onClick={nextCard}
              disabled={currentIndex === flashcards.length - 1}
              className="gap-2 w-full md:w-auto hover:bg-accent"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        )}

        {/* Completion Message */}
        {completedCards.size === flashcards.length && (
          <Card className="mt-6 border-2 border-primary/30 bg-card backdrop-blur-xl animate-in slide-in-from-bottom duration-500">
            <CardContent className="p-6 text-center">
              <Trophy className="h-10 w-10 mx-auto text-chart-4 mb-4" />
              <h3 className="text-xl font-bold mb-2">🎉 Congratulations!</h3>
              <p className="text-muted-foreground mb-4">
                You've completed all {flashcards.length} flashcards with {Math.round(accuracy)}% accuracy!
              </p>
              <div className="flex gap-2 justify-center">
                <Button onClick={resetProgress} variant="outline" className="gap-2">
                  <RotateCcw className="h-4 w-4" />
                  Study Again
                </Button>
                <Button onClick={onClose} className="gap-2">
                  Done
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
