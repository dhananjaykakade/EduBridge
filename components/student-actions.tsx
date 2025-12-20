import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MessageCircle, BookOpen, Zap, Users, Target, Bot } from "lucide-react"
import Link from "next/link"

export function StudentActions() {
  const actions = [
    {
      title: "Ask Question",
      description: "Get help from teachers",
      icon: MessageCircle,
      isPrimary: true,
      href: "/chat/maths",
    },
    {
      title: "AI Study Assistant",
      description: "Practice with AI tutor",
      icon: Bot,
      isPrimary: false,
      href: "/chat?type=ai",
    },
    {
      title: "Browse Notes",
      description: "Access study materials",
      icon: BookOpen,
      isPrimary: false,
      href: "/upload-notes",
    },
    {
      title: "Practice Flashcards",
      description: "Review and memorize",
      icon: Zap,
      isPrimary: false,
      href: "/flashcards",
    },
    {
      title: "Find Study Groups",
      description: "Connect with peers",
      icon: Users,
      isPrimary: false,
      href: "/study-groups",
    },
    {
      title: "Set Goals",
      description: "Track your progress",
      icon: Target,
      isPrimary: false,
      href: "/goals",
    },
  ]

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="text-lg font-heading">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 ">
        {actions.map((action) => (
          <Link key={action.title} href={action.href}>
            <Button 
              variant={action.isPrimary ? "default" : "ghost"} 
              className={`w-full justify-start mb-2 p-6 transition-all duration-200 md:hover:scale-[1.01] border-2 border-muted ${
                action.isPrimary 
                  ? "bg-primary hover:bg-primary/90" 
                  : "bg-muted/40 hover:bg-muted/70"
              }`}
            >
              <action.icon className="h-4 w-4 flex-shrink-0" />
              <div className="text-left space-y-0.5 min-w-0 flex-1">
                <div className="font-medium text-sm leading-tight">{action.title}</div>
                <div className="text-xs opacity-70 leading-tight">{action.description}</div>
              </div>
            </Button>
          </Link>
        ))}
      </CardContent>
    </Card>
  )
}
