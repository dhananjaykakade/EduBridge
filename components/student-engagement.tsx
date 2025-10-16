import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, Users, Clock, Target } from "lucide-react"

export function StudentEngagement() {
  const engagementData = [
    {
      subject: "Mathematics",
      students: 45,
      engagement: 92,
      avgTime: "25 min",
      color: "bg-primary",
    },
    {
      subject: "Physics",
      students: 38,
      engagement: 87,
      avgTime: "22 min",
      color: "bg-accent",
    },
    {
      subject: "Chemistry",
      students: 44,
      engagement: 94,
      avgTime: "28 min",
      color: "bg-green-500",
    },
  ]

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="text-lg font-heading flex items-center">
          <TrendingUp className="mr-2 h-5 w-5 text-green-500" />
          Student Engagement by Subject
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {engagementData.map((data) => (
          <div key={data.subject} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-foreground">{data.subject}</h3>
              <span className="text-sm text-muted-foreground">{data.engagement}% engaged</span>
            </div>

            <Progress value={data.engagement} className="h-2" />

            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{data.students} students</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{data.avgTime} avg</span>
              </div>
              <div className="flex items-center space-x-2">
                <Target className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Active</span>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
