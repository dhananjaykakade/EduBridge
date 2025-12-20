import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Clock, CheckCircle, AlertCircle, ArrowRight } from "lucide-react"

export function MyQuestions() {
  const questions = [
    {
      id: "1",
      subject: "Mathematics",
      question: "How do I solve quadratic equations using the quadratic formula?",
      time: "2 hours ago",
      status: "answered",
      teacher: "Dr. Johnson",
    },
    {
      id: "2",
      subject: "Physics",
      question: "Can you explain the concept of momentum and its conservation?",
      time: "5 hours ago",
      status: "pending",
    },
    {
      id: "3",
      subject: "Chemistry",
      question: "What's the difference between ionic and covalent bonds?",
      time: "1 day ago",
      status: "answered",
      teacher: "Prof. Smith",
    },
    {
      id: "4",
      subject: "Mathematics",
      question: "How do I find the derivative of trigonometric functions?",
      time: "2 days ago",
      status: "pending",
    },
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "answered":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "pending":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "answered":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <Card className="border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-heading flex items-center">
          <MessageCircle className="mr-2 h-5 w-5 text-primary" />
          My Questions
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
                <Badge variant="outline" className="text-xs">
                  {question.subject}
                </Badge>
                <Badge className={`text-xs ${getStatusColor(question.status)}`}>
                  {getStatusIcon(question.status)}
                  <span className="ml-1">{question.status}</span>
                </Badge>
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                <Clock className="mr-1 h-3 w-3" />
                {question.time}
              </div>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2">{question.question}</p>
            {question.teacher && <p className="text-xs text-muted-foreground">Answered by {question.teacher}</p>}
            <div className="flex justify-end">
              <Button size="sm" variant="outline">
                {question.status === "answered" ? "View Answer" : "Check Status"}
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
