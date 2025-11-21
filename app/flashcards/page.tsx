"use client"
import { useState, useEffect } from "react"
import { MobileNav } from "@/components/mobile-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Brain, 
  Play, 
  Plus, 
  RotateCcw, 
  Trophy, 
  Loader2, 
  Sparkles,
  Pencil,
  Trash2,
  Save,
  X,
  Eye,
  BookOpen
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { FlashcardViewer } from "@/components/FlashcardViewer"
import { useFlashcards } from "@/hooks/useFlashcards"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface Flashcard {
  id: string
  question: string
  answer: string
  source: string
  chunk_index: number
  style: string
  subject?: string
  difficulty?: number
}

export default function FlashcardsPage() {
  const { user } = useAuth()
  const [isGenerating, setIsGenerating] = useState(false)
  const [subject, setSubject] = useState("")
  const [count, setCount] = useState(10)
  const [style, setStyle] = useState<'question_answer' | 'did_you_know'>('question_answer')
  const [viewingFlashcards, setViewingFlashcards] = useState<Flashcard[] | null>(null)
  const [viewingTitle, setViewingTitle] = useState("")
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null)
  const [deletingCardId, setDeletingCardId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ question: '', answer: '', subject: '', difficulty: 1 })
  
  const { cards: savedCards, loading: savedLoading, error: savedError, refetch, updateCard, deleteCard } = useFlashcards(subject || undefined)
  
  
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
      
      if (result.success) {
        alert(`✅ Successfully generated ${result.data.total_generated} flashcards!`)
        setSubject('')
        refetch() // Refresh the saved cards list
      }
    } catch (error) {
      console.error('Error generating flashcards:', error)
      alert('Failed to generate flashcards. Please ensure the RAG server is running.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleEditCard = (card: Flashcard) => {
    setEditingCard(card)
    setEditForm({
      question: card.question,
      answer: card.answer,
      subject: card.subject || '',
      difficulty: card.difficulty || 1
    })
  }

  const handleSaveEdit = async () => {
    if (!editingCard) return

    try {
      await updateCard(editingCard.id, editForm)
      setEditingCard(null)
      alert('✅ Flashcard updated successfully!')
    } catch (error) {
      alert('Failed to update flashcard')
    }
  }

  const handleDeleteCard = async (id: string) => {
    try {
      await deleteCard(id)
      setDeletingCardId(null)
      alert('✅ Flashcard deleted successfully!')
    } catch (error) {
      alert('Failed to delete flashcard')
    }
  }

  const handleViewCards = (cards: Flashcard[], title: string) => {
    setViewingFlashcards(cards)
    setViewingTitle(title)
  }

  const achievements = [
    { title: "Total Cards", value: savedCards.length.toString(), icon: Brain },
    { title: "Subjects", value: new Set(savedCards.map(c => c.subject).filter(Boolean)).size.toString(), icon: BookOpen },
    { title: "This Week", value: savedCards.filter(c => {
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return new Date(c.created_at) > weekAgo
    }).length.toString(), icon: Sparkles },
  ]

  const groupedBySubject = savedCards.reduce((acc, card) => {
    const subj = card.subject || 'General'
    if (!acc[subj]) acc[subj] = []
    acc[subj].push(card)
    return acc
  }, {} as Record<string, typeof savedCards>)

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0" suppressHydrationWarning>
      <div className="max-w-4xl mx-auto p-4 pt-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-heading font-bold">Flashcards</h1>
            <p className="text-muted-foreground">Master concepts with spaced repetition</p>
          </div>
        </div>

        {/* RAG Flashcard Generator */}
        <Card id="generate-section" className="border-primary/20 bg-primary/5 mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Generate AI Flashcards from Your Notes
            </CardTitle>
            <CardDescription>
              Our AI analyzes your uploaded documents and creates smart flashcards automatically
            </CardDescription>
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

        {/* Saved Flashcards by Subject */}
        {Object.keys(groupedBySubject).length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-heading font-semibold mb-4">Your Flashcard Library</h2>
            <div className="space-y-4">
              {Object.entries(groupedBySubject).map(([subj, cards]) => (
                <Card key={subj} className="border-border hover:border-primary/30 transition-colors">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg font-heading flex items-center gap-2">
                          {subj}
                          <Badge variant="secondary" className="text-xs">
                            {cards.length} cards
                          </Badge>
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          Generated from your uploaded documents
                        </p>
                      </div>
                      <Brain className="h-6 w-6 text-primary" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {/* Card Preview (first 3) */}
                      <div className="grid gap-2">
                        {cards.slice(0, 3).map((card) => (
                          <div
                            key={card.id}
                            className="flex items-start justify-between p-3 rounded-lg border bg-secondary/10"
                          >
                            <div className="flex-1 pr-4">
                              <p className="text-sm font-medium mb-1 line-clamp-1">{card.question}</p>
                              <p className="text-xs text-muted-foreground line-clamp-2">{card.answer}</p>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleEditCard(card as Flashcard)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => setDeletingCardId(card.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {cards.length > 3 && (
                        <p className="text-xs text-muted-foreground text-center">
                          + {cards.length - 3} more cards
                        </p>
                      )}

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() => handleViewCards(cards as Flashcard[], `${subj} Flashcards`)}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          Study All ({cards.length})
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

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
        {savedCards.length > 0 && (
          <Card className="border-primary/20 bg-primary/5 mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-heading font-semibold text-lg mb-1">Ready for a quick review?</h3>
                  <p className="text-muted-foreground text-sm">Study all {savedCards.length} flashcards</p>
                </div>
                <Button 
                  className="bg-primary hover:bg-primary/90"
                  onClick={() => handleViewCards(savedCards as Flashcard[], 'All Flashcards')}
                >
                  <Play className="mr-2 h-4 w-4" />
                  Start Review
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {savedCards.length === 0 && !savedLoading && (
          <Card className="border-dashed">
            <CardContent className="p-12 text-center">
              <Brain className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No Flashcards Yet</h3>
              <p className="text-muted-foreground mb-4">
                Generate your first set of AI-powered flashcards from your uploaded documents
              </p>
              <Button onClick={() => document.getElementById('generate-section')?.scrollIntoView({ behavior: 'smooth' })}>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Flashcards
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
      <MobileNav />
      
      {/* Flashcard Viewer Modal */}
      {viewingFlashcards && viewingFlashcards.length > 0 && (
        <FlashcardViewer
          flashcards={viewingFlashcards}
          title={viewingTitle}
          onClose={() => {
            setViewingFlashcards(null)
            setViewingTitle('')
          }}
        />
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingCard} onOpenChange={(open) => !open && setEditingCard(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Flashcard</DialogTitle>
            <DialogDescription>
              Update the question and answer for this flashcard
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Question</label>
              <Textarea
                value={editForm.question}
                onChange={(e) => setEditForm(prev => ({ ...prev, question: e.target.value }))}
                rows={3}
                placeholder="Enter question..."
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Answer</label>
              <Textarea
                value={editForm.answer}
                onChange={(e) => setEditForm(prev => ({ ...prev, answer: e.target.value }))}
                rows={4}
                placeholder="Enter answer..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Subject</label>
                <Input
                  value={editForm.subject}
                  onChange={(e) => setEditForm(prev => ({ ...prev, subject: e.target.value }))}
                  placeholder="e.g., Mathematics"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Difficulty (1-5)</label>
                <Select
                  value={editForm.difficulty.toString()}
                  onValueChange={(val) => setEditForm(prev => ({ ...prev, difficulty: parseInt(val) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 - Very Easy</SelectItem>
                    <SelectItem value="2">2 - Easy</SelectItem>
                    <SelectItem value="3">3 - Medium</SelectItem>
                    <SelectItem value="4">4 - Hard</SelectItem>
                    <SelectItem value="5">5 - Very Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingCard(null)}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingCardId} onOpenChange={(open) => !open && setDeletingCardId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Flashcard?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The flashcard will be permanently removed from your library.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingCardId && handleDeleteCard(deletingCardId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
