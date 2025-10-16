import { Navbar } from "@/components/navbar"
import { HeroSection } from "@/components/hero-section"
import { FeaturesSection } from "@/components/features-section"
import { TestimonialsSection } from "@/components/testimonials-section"
import { PublicRoute } from "@/components/auth/PublicRoute"

export default function HomePage() {
  return (
    <PublicRoute>
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <TestimonialsSection />
      </main>
    </div>
    </PublicRoute>
  )
}
