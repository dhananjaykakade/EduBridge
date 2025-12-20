"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Clock, Bot, X, ArrowRight } from "lucide-react"
import { useState } from "react"
import Link from "next/link"

export function VerificationAlerts() {
  const [alerts, setAlerts] = useState([
    {
      id: "alert-1",
      type: "urgent_verification" as const,
      count: 3,
      message: "AI responses waiting for verification over 15 minutes",
      action: "Review Now",
      link: "/verification?filter=urgent",
    },
    {
      id: "alert-2",
      type: "high_priority_chat" as const,
      count: 2,
      message: "High priority student questions need immediate attention",
      action: "View Chats",
      link: "/teacher-chat?filter=urgent",
    },
  ])

  const dismissAlert = (id: string) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== id))
  }

  if (alerts.length === 0) {
    return null
  }

  return (
    <div className="mb-6 space-y-3">
      {alerts.map((alert) => (
        <Card
          key={alert.id}
          className={`border-l-4 ${
            alert.type === "urgent_verification"
              ? "border-l-yellow-500 bg-yellow-50/50"
              : "border-l-red-500 bg-red-50/50"
          }`}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {alert.type === "urgent_verification" ? (
                    <Bot className="h-5 w-5 text-yellow-600" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                  )}
                  <Badge
                    variant={alert.type === "urgent_verification" ? "secondary" : "destructive"}
                    className="text-xs"
                  >
                    {alert.count}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{alert.message}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Requires immediate attention</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link href={alert.link}>
                  <Button size="sm" variant={alert.type === "urgent_verification" ? "default" : "destructive"}>
                    {alert.action}
                    <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={() => dismissAlert(alert.id)}>
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
