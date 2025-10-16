"use client"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ChevronLeft, ChevronRight, RotateCcw, Eye, EyeOff, X } from "lucide-react"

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
  const [showAnswer, setShowAnswer] = useState(false)
  const [completedCards, setCompletedCards] = useState<Set<number>>(new Set())
  const [submitting, setSubmitting] = useState(false)

  const currentCard = flashcards[currentIndex]
  const progress = (completedCards.size / flashcards.length) * 100

  const nextCard = () => {
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setShowAnswer(false)
    }
  }

  const prevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
      setShowAnswer(false)
    }
  }

  const toggleAnswer = () => {
    setShowAnswer(!showAnswer)
    if (!showAnswer) {
      setCompletedCards(prev => new Set([...prev, currentIndex]))
    }
  }

  const gradeCurrent = async (grade: 'correct' | 'incorrect') => {
    const card = flashcards[currentIndex]
    if (!card) return
    try {
      setSubmitting(true)
      const token = localStorage.getItem('auth_token')
      if (!token) throw new Error('No auth token')
      const res = await fetch('/api/flashcards/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ flashcard_id: card.id, grade })
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j.error || 'Failed to save progress')
      }
      // Mark as completed and advance
      setCompletedCards(prev => new Set([...prev, currentIndex]))
      setShowAnswer(true)
      // small delay then next
      setTimeout(() => {
        if (currentIndex < flashcards.length - 1) {
          setCurrentIndex(i => i + 1)
          setShowAnswer(false)
        }
      }, 250)
    } catch (e) {
      console.error('Progress save error:', e)
    } finally {
      setSubmitting(false)
    }
  }

  const resetProgress = () => {
    setCompletedCards(new Set())
    setCurrentIndex(0)
    setShowAnswer(false)
  }

  if (!currentCard) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="p-6 text-center">
            <p>No flashcards available</p>
            <Button onClick={onClose} className="mt-4">Close</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{title}</CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Card {currentIndex + 1} of {flashcards.length}</span>
              <span>{completedCards.size} completed</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Flashcard */}
          <div className="min-h-[300px] flex flex-col">
            {/* Question */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="outline" className="text-xs">
                  {currentCard.style === 'did_you_know' ? 'Did You Know?' : 'Question'}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  Source: Chunk {currentCard.chunk_index}
                </Badge>
              </div>
              <div className="bg-muted/30 rounded-lg p-6 mb-4">
                <p className="text-lg leading-relaxed">{currentCard.question}</p>
              </div>
            </div>

            {/* Answer */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium">Answer</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleAnswer}
                  className="gap-2"
                >
                  {showAnswer ? (
                    <>
                      <EyeOff className="h-4 w-4" />
                      Hide Answer
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4" />
                      Show Answer
                    </>
                  )}
                </Button>
              </div>
              
              <div className={`bg-primary/5 rounded-lg p-6 transition-all duration-300 ${
                showAnswer ? 'opacity-100' : 'opacity-30 blur-sm'
              }`}>
                <p className="leading-relaxed">{currentCard.answer}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between pt-4 border-t">
            <Button
              variant="outline"
              onClick={prevCard}
              disabled={currentIndex === 0}
              className="gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <div className="flex gap-2">
              <Button
                variant="default"
                size="sm"
                onClick={() => gradeCurrent('correct')}
                disabled={submitting}
                className="gap-2"
              >
                I got it right
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => gradeCurrent('incorrect')}
                disabled={submitting}
                className="gap-2"
              >
                I got it wrong
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={resetProgress}
                className="gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
            </div>

            <Button
              variant="outline"
              onClick={nextCard}
              disabled={currentIndex === flashcards.length - 1}
              className="gap-2"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Completion Message */}
          {completedCards.size === flashcards.length && (
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <p className="text-green-700 dark:text-green-300 font-medium">
                🎉 Congratulations! You've completed all flashcards!
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
