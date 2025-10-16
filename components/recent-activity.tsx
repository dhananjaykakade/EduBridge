import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, MessageCircle, FileText, Users, ThumbsUp } from "lucide-react"

export function RecentActivity() {
  const activities = [
    {
      id: "1",
      type: "question",
      message: "Answered question about derivatives",
      student: "BrightMind123",
      time: "2 min ago",
      icon: MessageCircle,
      color: "text-primary",
    },
    {
      id: "2",
      type: "upload",
      message: "Uploaded new notes for Physics",
      time: "15 min ago",
      icon: FileText,
      color: "text-green-500",
    },
    {
      id: "3",
      type: "student",
      message: "New student connected",
      student: "EagerLearner88",
      time: "1 hour ago",
      icon: Users,
      color: "text-blue-500",
    },
    {
      id: "4",
      type: "feedback",
      message: "Received positive feedback",
      student: "SmartThinker99",
      time: "2 hours ago",
      icon: ThumbsUp,
      color: "text-accent",
    },
    {
      id: "5",
      type: "question",
      message: "Answered chemistry question",
      student: "CuriousLearner42",
      time: "3 hours ago",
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
              {activity.student && (
                <Badge variant="outline" className="text-xs">
                  {activity.student}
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
