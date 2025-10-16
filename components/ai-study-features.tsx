"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Brain, BookOpen, Target, Zap, CheckCircle } from "lucide-react"
import { useState } from "react"

interface AIStudyFeaturesProps {
  subject: string
  onFeatureSelect: (feature: string) => void
}

export function AIStudyFeatures({ subject, onFeatureSelect }: AIStudyFeaturesProps) {
  const [studyProgress] = useState({
    completed: 65,
    topics: [
      { name: "Basic Concepts", completed: true },
      { name: "Intermediate Topics", completed: true },
      { name: "Advanced Applications", completed: false },
      { name: "Problem Solving", completed: false },
    ],
  })

  const studyFeatures = [
    {
      id: "quiz",
      title: "Practice Quiz",
      description: "Test your knowledge with AI-generated questions",
      icon: Target,
      color: "bg-blue-500",
    },
    {
      id: "explain",
      title: "Concept Explanation",
      description: "Get detailed explanations of complex topics",
      icon: Brain,
      color: "bg-purple-500",
    },
    {
      id: "examples",
      title: "Practice Examples",
      description: "Work through step-by-step examples",
      icon: BookOpen,
      color: "bg-green-500",
    },
    {
      id: "flashcards",
      title: "Smart Flashcards",
      description: "Review key concepts with adaptive flashcards",
      icon: Zap,
      color: "bg-orange-500",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Study Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Your {subject} Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Overall Progress</span>
                <span>{studyProgress.completed}%</span>
              </div>
              <Progress value={studyProgress.completed} className="h-2" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {studyProgress.topics.map((topic, index) => (
                <div key={index} className="flex items-center gap-2">
                  <CheckCircle className={`h-4 w-4 ${topic.completed ? "text-green-500" : "text-muted-foreground"}`} />
                  <span className={`text-sm ${topic.completed ? "text-foreground" : "text-muted-foreground"}`}>
                    {topic.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Study Features */}
      <div>
        <h3 className="text-lg font-heading font-semibold mb-3">AI Study Tools</h3>
        <div className="grid grid-cols-2 gap-3">
          {studyFeatures.map((feature) => (
            <Card
              key={feature.id}
              className="border-border hover:border-primary/50 transition-all cursor-pointer group"
              onClick={() => onFeatureSelect(feature.id)}
            >
              <CardContent className="p-4">
                <div className="flex flex-col items-center gap-3 text-center">
                  <div
                    className={`w-12 h-12 ${feature.color} rounded-lg flex items-center justify-center text-white group-hover:scale-110 transition-transform`}
                  >
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm mb-1">{feature.title}</h4>
                    <p className="text-xs text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start bg-transparent"
              onClick={() => onFeatureSelect("summary")}
            >
              <BookOpen className="h-4 w-4 mr-2" />
              Get Topic Summary
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start bg-transparent"
              onClick={() => onFeatureSelect("homework")}
            >
              <Target className="h-4 w-4 mr-2" />
              Homework Help
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start bg-transparent"
              onClick={() => onFeatureSelect("study-plan")}
            >
              <Brain className="h-4 w-4 mr-2" />
              Create Study Plan
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
