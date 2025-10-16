import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Sparkles } from "lucide-react"

export function HeroSection() {
  const isAuthenticated = false // This would be dynamic based on actual auth state
  const userRole = "student" // This would come from user data: "student" | "teacher"

  return (
    <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto text-center">
        {/* Hero Badge */}
        <div className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-8">
          <Sparkles className="h-4 w-4" />
          <span>Anonymous Learning Platform</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold leading-tight mb-6">
          Bridging the gap between{" "}
          <span className="text-transparent bg-gradient-to-r from-primary to-accent bg-clip-text">
            students and teachers
          </span>
        </h1>

        {/* Subheading */}
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 leading-relaxed">
          Ask doubts anonymously, get AI-powered answers, share notes, and master concepts with interactive flashcards.
          Learning made simple, safe, and effective.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
          {isAuthenticated ? (
            <Button size="lg" className="w-full sm:w-auto text-lg px-8 py-3" asChild>
              <Link href={userRole === "student" ? "/student-dashboard" : "/teacher-dashboard"}>
                Go to Dashboard
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          ) : (
            <>
              <Button size="lg" className="w-full sm:w-auto text-lg px-8 py-3" asChild>
                <Link href="/register?role=teacher">
                  Join as Teacher
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto text-lg px-8 py-3 border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
                asChild
              >
                <Link href="/register?role=student">Continue as Student</Link>
              </Button>
            </>
          )}
        </div>

        {/* Hero Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-2xl mx-auto">
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-primary mb-1">10K+</div>
            <div className="text-sm text-muted-foreground">Students</div>
          </div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-accent mb-1">500+</div>
            <div className="text-sm text-muted-foreground">Teachers</div>
          </div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-primary mb-1">50K+</div>
            <div className="text-sm text-muted-foreground">Doubts Solved</div>
          </div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-accent mb-1">95%</div>
            <div className="text-sm text-muted-foreground">Success Rate</div>
          </div>
        </div>
      </div>
    </section>
  )
}
