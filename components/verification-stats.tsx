"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Edit3, TrendingUp, Clock } from "lucide-react"

export function VerificationStats() {
  const stats = {
    totalVerified: 156,
    approved: 124,
    edited: 28,
    rejected: 4,
    averageTime: "8.5 minutes",
    accuracy: 89,
    studentSatisfaction: 4.7,
  }

  const recentActivity = [
    {
      id: "1",
      action: "approved",
      subject: "Mathematics",
      time: "2 min ago",
      confidence: 0.94,
    },
    {
      id: "2",
      action: "edited",
      subject: "Physics",
      time: "5 min ago",
      confidence: 0.78,
    },
    {
      id: "3",
      action: "approved",
      subject: "Chemistry",
      time: "12 min ago",
      confidence: 0.91,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
            <div className="text-sm text-muted-foreground">Approved</div>
            <Progress value={(stats.approved / stats.totalVerified) * 100} className="h-1 mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.edited}</div>
            <div className="text-sm text-muted-foreground">Edited</div>
            <Progress value={(stats.edited / stats.totalVerified) * 100} className="h-1 mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
            <div className="text-sm text-muted-foreground">Rejected</div>
            <Progress value={(stats.rejected / stats.totalVerified) * 100} className="h-1 mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.accuracy}%</div>
            <div className="text-sm text-muted-foreground">AI Accuracy</div>
            <Progress value={stats.accuracy} className="h-1 mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Average Verification Time</span>
              <Badge variant="outline">{stats.averageTime}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Student Satisfaction</span>
              <Badge variant="outline">{stats.studentSatisfaction}/5.0</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Response Quality</span>
              <Badge variant="outline" className="text-green-600 border-green-600">
                Excellent
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {activity.action === "approved" && <CheckCircle className="h-4 w-4 text-green-600" />}
                  {activity.action === "edited" && <Edit3 className="h-4 w-4 text-blue-600" />}
                  {activity.action === "rejected" && <XCircle className="h-4 w-4 text-red-600" />}
                  <span className="text-sm">{activity.subject}</span>
                  <Badge variant="outline" className="text-xs">
                    {Math.round(activity.confidence * 100)}%
                  </Badge>
                </div>
                <span className="text-xs text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
