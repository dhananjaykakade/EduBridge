import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Clock, ArrowRight } from "lucide-react"

export function RecentQuestions() {
  const questions = [
    {
      id: "1",
      student: "CuriousLearner42",
      subject: "Mathematics",
      question: "How do I solve quadratic equations using the quadratic formula?",
      time: "5 minutes ago",
      priority: "high",
    },
    {
      id: "2",
      student: "SmartThinker99",
      subject: "Physics",
      question: "Can you explain the concept of momentum and its conservation?",
      time: "12 minutes ago",
      priority: "medium",
    },
    {
      id: "3",
      student: "EagerStudent7",
      subject: "Chemistry",
      question: "What's the difference between ionic and covalent bonds?",
      time: "25 minutes ago",
      priority: "low",
    },
    {
      id: "4",
      student: "BrightMind123",
      subject: "Mathematics",
      question: "How do I find the derivative of trigonometric functions?",
      time: "1 hour ago",
      priority: "medium",
    },
  ]

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      case "medium":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "low":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <Card className="border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-heading flex items-center">
          <MessageCircle className="mr-2 h-5 w-5 text-primary" />
          Recent Questions
        </CardTitle>
        <Button variant="outline" size="sm">
          View All
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {questions.map((question) => (
          <div key={question.id} className="flex flex-col space-y-2 p-4 rounded-lg border border-border bg-card/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="font-medium text-foreground">{question.student}</span>
                <Badge variant="outline" className="text-xs">
                  {question.subject}
                </Badge>
                <Badge className={`text-xs ${getPriorityColor(question.priority)}`}>{question.priority}</Badge>
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                <Clock className="mr-1 h-3 w-3" />
                {question.time}
              </div>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2">{question.question}</p>
            <div className="flex justify-end">
              <Button size="sm" variant="outline">
                Answer
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
