import { Card, CardContent } from "@/components/ui/card"
import { MessageCircle, Brain, FileText, Zap, Shield, Users } from "lucide-react"

const features = [
  {
    icon: MessageCircle,
    title: "Anonymous Doubt Chat",
    description: "Ask questions without fear of judgment. Connect with teachers in a safe, anonymous environment.",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    icon: Zap,
    title: "AI-Powered Answers",
    description: "Get instant, intelligent responses to your questions powered by advanced AI technology.",
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
  {
    icon: Brain,
    title: "Interactive Flashcards",
    description: "Master concepts with spaced repetition and interactive flashcard sessions.",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    icon: FileText,
    title: "Notes Sharing",
    description: "Access and share high-quality notes from teachers and top-performing students.",
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
  {
    icon: Shield,
    title: "Safe Learning Space",
    description: "Moderated environment ensuring respectful and productive learning interactions.",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    icon: Users,
    title: "Community Driven",
    description: "Join a thriving community of learners and educators supporting each other.",
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-heading font-bold mb-4">
            Everything you need to{" "}
            <span className="text-transparent bg-gradient-to-r from-primary to-accent bg-clip-text">
              excel in learning
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover powerful features designed to make learning more effective, engaging, and accessible for everyone.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <Card key={index} className="border-border hover:border-primary/50 transition-colors duration-300 group">
                <CardContent className="p-6">
                  <div
                    className={`inline-flex items-center justify-center w-12 h-12 rounded-lg ${feature.bgColor} mb-4 group-hover:scale-110 transition-transform duration-300`}
                  >
                    <Icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <h3 className="text-xl font-heading font-semibold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
