"use client"
import { useEffect, useMemo, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabaseClient'

export interface DbFlashcard {
  id: string
  note_id: string | null
  question: string
  answer: string
  difficulty: number | null
  created_by: string
  created_at: string
  updated_at: string
  subject?: string | null
  style?: string | null
  source?: string | null
  chunk_index?: number | null
}

export function useFlashcards(subject?: string) {
  const [cards, setCards] = useState<DbFlashcard[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchCards = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) throw new Error('No auth token')
      const url = subject ? `/api/flashcards?subject=${encodeURIComponent(subject)}` : '/api/flashcards'
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to fetch flashcards')
      setCards(json.data || [])
    } catch (e: any) {
      setError(e.message || 'Failed to fetch flashcards')
    } finally {
      setLoading(false)
    }
  }, [subject])

  const updateCard = useCallback(async (id: string, updates: Partial<DbFlashcard>) => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) throw new Error('No auth token')

      const res = await fetch('/api/flashcards', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ id, ...updates })
      })

      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to update flashcard')

      // Optimistically update local state
      setCards(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c))
      return json.data
    } catch (e: any) {
      setError(e.message || 'Failed to update flashcard')
      throw e
    }
  }, [])

  const deleteCard = useCallback(async (id: string) => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) throw new Error('No auth token')

      const res = await fetch(`/api/flashcards?id=${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })

      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to delete flashcard')

      // Optimistically update local state
      setCards(prev => prev.filter(c => c.id !== id))
      return true
    } catch (e: any) {
      setError(e.message || 'Failed to delete flashcard')
      throw e
    }
  }, [])

  useEffect(() => {
    fetchCards()
  }, [fetchCards])

  // Realtime subscription for inserts/updates
  useEffect(() => {
    const channel = supabase
      .channel('realtime:flashcards')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'flashcards' },
        (payload: any) => {
          setCards((prev) => {
            if (payload.eventType === 'INSERT') {
              return [payload.new as DbFlashcard, ...prev]
            }
            if (payload.eventType === 'UPDATE') {
              return prev.map((c) => (c.id === payload.new.id ? (payload.new as DbFlashcard) : c))
            }
            if (payload.eventType === 'DELETE') {
              return prev.filter((c) => c.id !== payload.old.id)
            }
            return prev
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return { cards, loading, error, refetch: fetchCards, updateCard, deleteCard }
}
