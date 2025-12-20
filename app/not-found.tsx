"use client"

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Home, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-md w-full border-border">
        <CardContent className="pt-12 pb-8 text-center">
          {/* 404 Illustration */}
          <div className="mb-6">
            <div className="text-9xl font-bold text-primary/20">404</div>
          </div>

          {/* Message */}
          <h1 className="text-2xl font-heading font-bold mb-2">Page Not Found</h1>
          <p className="text-muted-foreground mb-8">
            Sorry, we couldn't find the page you're looking for. It might have been moved or deleted.
          </p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild>
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                Go Home
              </Link>
            </Button>
            <Button variant="outline" onClick={() => window.history.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
          </div>

          {/* Helpful Links */}
          <div className="mt-8 pt-8 border-t border-border">
            <p className="text-sm text-muted-foreground mb-3">You might be looking for:</p>
            <div className="flex flex-wrap gap-2 justify-center">
              <Button variant="link" size="sm" asChild>
                <Link href="/student-dashboard">Dashboard</Link>
              </Button>
              <Button variant="link" size="sm" asChild>
                <Link href="/chat">Chat</Link>
              </Button>
              <Button variant="link" size="sm" asChild>
                <Link href="/flashcards">Flashcards</Link>
              </Button>
              <Button variant="link" size="sm" asChild>
                <Link href="/notes">Notes</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
