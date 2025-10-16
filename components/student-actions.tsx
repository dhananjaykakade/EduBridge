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
      color: "bg-primary/10 text-primary border-primary/20",
      href: "/chat/maths",
    },
    {
      title: "AI Study Assistant",
      description: "Practice with AI tutor",
      icon: Bot,
      color: "bg-blue-500/10 text-blue-500 border-blue-500/20",
      href: "/chat?type=ai",
    },
    {
      title: "Browse Notes",
      description: "Access study materials",
      icon: BookOpen,
      color: "bg-green-500/10 text-green-500 border-green-500/20",
      href: "/notes",
    },
    {
      title: "Practice Flashcards",
      description: "Review and memorize",
      icon: Zap,
      color: "bg-accent/10 text-accent border-accent/20",
      href: "/flashcards",
    },
    {
      title: "Find Study Groups",
      description: "Connect with peers",
      icon: Users,
      color: "bg-purple-500/10 text-purple-500 border-purple-500/20",
      href: "/study-groups",
    },
    {
      title: "Set Goals",
      description: "Track your progress",
      icon: Target,
      color: "bg-orange-500/10 text-orange-500 border-orange-500/20",
      href: "/goals",
    },
  ]

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="text-lg font-heading">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {actions.map((action) => (
          <Link key={action.title} href={action.href}>
            <Button variant="outline" className={`w-full justify-start h-auto p-4 ${action.color}`}>
              <action.icon className="mr-3 h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">{action.title}</div>
                <div className="text-xs opacity-70">{action.description}</div>
              </div>
            </Button>
          </Link>
        ))}
      </CardContent>
    </Card>
  )
}
