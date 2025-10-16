import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload, Plus, BookOpen, Users, MessageCircle, CheckCircle } from "lucide-react"
import Link from "next/link"

export function TeacherActions() {
  const actions = [
    {
      title: "Manage Chats",
      description: "View student conversations",
      icon: MessageCircle,
      color: "bg-primary/10 text-primary border-primary/20",
      href: "/teacher-chat",
    },
    {
      title: "Verify AI Responses",
      description: "Review AI answers",
      icon: CheckCircle,
      color: "bg-blue-500/10 text-blue-500 border-blue-500/20",
      href: "/verification",
    },
    {
      title: "Upload Notes",
      description: "Share study materials",
      icon: Upload,
      color: "bg-green-500/10 text-green-500 border-green-500/20",
      href: "/upload-notes",
    },
    {
      title: "Create Flashcards",
      description: "Build practice sets",
      icon: Plus,
      color: "bg-accent/10 text-accent border-accent/20",
      href: "/create-flashcards",
    },
    {
      title: "Manage Subjects",
      description: "Update your subjects",
      icon: BookOpen,
      color: "bg-purple-500/10 text-purple-500 border-purple-500/20",
      href: "/manage-subjects",
    },
    {
      title: "View Students",
      description: "See connected students",
      icon: Users,
      color: "bg-orange-500/10 text-orange-500 border-orange-500/20",
      href: "/students",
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
