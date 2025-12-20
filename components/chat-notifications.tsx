"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, MessageCircle, X, Bell } from "lucide-react"
import { useState } from "react"

export function ChatNotifications() {
  const [notifications, setNotifications] = useState([
    {
      id: "notif-1",
      type: "response" as const,
      subject: "Mathematics",
      message: "Your teacher has verified the AI response about quadratic equations",
      timestamp: "2 min ago",
      isNew: true,
      chatId: "chat-1",
    },
    {
      id: "notif-2",
      type: "waiting" as const,
      subject: "Physics",
      message: "Your question about momentum is being reviewed by a teacher",
      timestamp: "15 min ago",
      isNew: true,
      chatId: "chat-2",
    },
  ])

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((notif) => notif.id !== id))
  }

  const dismissAll = () => {
    setNotifications([])
  }

  if (notifications.length === 0) {
    return null
  }

  return (
    <div className="mb-6 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">Chat Updates</span>
          <Badge variant="secondary" className="text-xs">
            {notifications.length}
          </Badge>
        </div>
        <Button variant="ghost" size="sm" onClick={dismissAll} className="text-xs">
          Dismiss All
        </Button>
      </div>

      {/* Notifications */}
      <div className="space-y-2">
        {notifications.map((notification) => (
          <Card
            key={notification.id}
            className={`border-l-4 ${
              notification.type === "response"
                ? "border-l-green-500 bg-green-50/50"
                : "border-l-yellow-500 bg-yellow-50/50"
            }`}
          >
            <CardContent className="p-3">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className="mt-0.5">
                    {notification.type === "response" ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <Clock className="h-4 w-4 text-yellow-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs">
                        {notification.subject}
                      </Badge>
                      {notification.isNew && (
                        <Badge variant="secondary" className="text-xs">
                          New
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-foreground mb-1">{notification.message}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">{notification.timestamp}</span>
                      <Button variant="ghost" size="sm" className="text-xs h-auto p-0">
                        <MessageCircle className="h-3 w-3 mr-1" />
                        View Chat
                      </Button>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => dismissNotification(notification.id)}
                  className="h-auto p-1"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
