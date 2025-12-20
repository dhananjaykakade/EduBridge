import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, BookOpen, Target, Calendar } from "lucide-react"

export function StudyProgress() {
  const progressData = [
    {
      subject: "Mathematics",
      progress: 78,
      totalTopics: 25,
      completedTopics: 19,
      nextTopic: "Integration by Parts",
      color: "bg-primary",
    },
    {
      subject: "Physics",
      progress: 65,
      totalTopics: 20,
      completedTopics: 13,
      nextTopic: "Electromagnetic Waves",
      color: "bg-accent",
    },
    {
      subject: "Chemistry",
      progress: 82,
      totalTopics: 18,
      completedTopics: 15,
      nextTopic: "Organic Reactions",
      color: "bg-green-500",
    },
  ]

  const weeklyGoal = {
    target: 15,
    completed: 11,
    progress: 73,
  }

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="text-lg font-heading flex items-center">
          <TrendingUp className="mr-2 h-5 w-5 text-green-500" />
          Study Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Weekly Goal */}
        <div className="p-4 rounded-lg border border-border bg-card/50">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium text-foreground flex items-center">
              <Target className="mr-2 h-4 w-4 text-primary" />
              Weekly Goal
            </h3>
            <span className="text-sm text-muted-foreground">
              {weeklyGoal.completed}/{weeklyGoal.target} hours
            </span>
          </div>
          <Progress value={weeklyGoal.progress} className="h-2 mb-2" />
          <p className="text-xs text-muted-foreground">
            {weeklyGoal.target - weeklyGoal.completed} hours remaining this week
          </p>
        </div>

        {/* Subject Progress */}
        {progressData.map((data) => (
          <div key={data.subject} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-foreground">{data.subject}</h3>
              <span className="text-sm text-muted-foreground">{data.progress}% complete</span>
            </div>

            <Progress value={data.progress} className="h-2" />

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center space-x-2">
                <BookOpen className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  {data.completedTopics}/{data.totalTopics} topics
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Next: {data.nextTopic}</span>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
