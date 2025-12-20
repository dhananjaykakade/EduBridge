import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, MessageCircle, BookOpen, Zap, CheckCircle } from "lucide-react"

export function StudentActivity() {
  const activities = [
    {
      id: "1",
      type: "question",
      message: "Asked about quadratic equations",
      subject: "Mathematics",
      time: "10 min ago",
      icon: MessageCircle,
      color: "text-primary",
    },
    {
      id: "2",
      type: "study",
      message: "Completed flashcard set",
      subject: "Physics",
      time: "1 hour ago",
      icon: Zap,
      color: "text-accent",
    },
    {
      id: "3",
      type: "notes",
      message: "Accessed chemistry notes",
      subject: "Chemistry",
      time: "2 hours ago",
      icon: BookOpen,
      color: "text-green-500",
    },
    {
      id: "4",
      type: "achievement",
      message: "Completed weekly goal",
      time: "1 day ago",
      icon: CheckCircle,
      color: "text-blue-500",
    },
    {
      id: "5",
      type: "question",
      message: "Received answer from teacher",
      subject: "Mathematics",
      time: "2 days ago",
      icon: MessageCircle,
      color: "text-primary",
    },
  ]

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="text-lg font-heading flex items-center">
          <Activity className="mr-2 h-5 w-5 text-muted-foreground" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start space-x-3">
            <div className={`p-2 rounded-full bg-background border border-border`}>
              <activity.icon className={`h-4 w-4 ${activity.color}`} />
            </div>
            <div className="flex-1 space-y-1">
              <p className="text-sm text-foreground">{activity.message}</p>
              {activity.subject && (
                <Badge variant="outline" className="text-xs">
                  {activity.subject}
                </Badge>
              )}
              <p className="text-xs text-muted-foreground">{activity.time}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
