import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  MessageCircle, 
  FileText, 
  Brain, 
  Users, 
  Upload, 
  HelpCircle, 
  TrendingUp, 
  Clock,
  Award,
  BookOpen
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useState, useEffect } from "react"

interface User {
  id: string
  role: "student" | "teacher"
  stats: {
    studentsConnected?: number
    notesUploaded?: number
    doubtsAnswered?: number
    doubtsAsked?: number
    flashcardsReviewed?: number
    notesAccessed?: number
    // Additional stats
    totalStudyTime?: number
    streakDays?: number
    averageResponseTime?: number
    helpfulRatings?: number
    subjectsExpertise?: number
  }
}

interface ProfileStatsProps {
  user: User
}

interface StatComparison {
  value: number
  percentChange: number
  trend: 'up' | 'down' | 'neutral'
}

export function ProfileStats({ user }: ProfileStatsProps) {
  const { user: authUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const [comparisons, setComparisons] = useState<Record<string, StatComparison>>({})
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'all'>('month')

  // Fetch comparative data for trends
  useEffect(() => {
    const fetchComparisons = async () => {
      if (!authUser || authUser.id !== user.id) return

      setLoading(true)
      try {
        const response = await fetch(`/api/users/${user.id}/stats/comparison?timeframe=${timeframe}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
          }
        })

        if (response.ok) {
          const data = await response.json()
          setComparisons(data.comparisons || {})
        }
      } catch (error) {
        console.error('Failed to fetch stat comparisons:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchComparisons()
  }, [user.id, authUser, timeframe])

  const studentStats = [
    {
      title: "Doubts Asked",
      value: user.stats.doubtsAsked || 0,
      icon: HelpCircle,
      color: "text-primary",
      bgColor: "bg-primary/10",
      description: "Questions you've asked teachers",
      key: "doubtsAsked"
    },
    {
      title: "Flashcards Reviewed",
      value: user.stats.flashcardsReviewed || 0,
      icon: Brain,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      description: "Cards studied for better retention",
      key: "flashcardsReviewed"
    },
    {
      title: "Notes Accessed",
      value: user.stats.notesAccessed || 0,
      icon: FileText,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      description: "Study materials you've viewed",
      key: "notesAccessed"
    },
    {
      title: "Study Streak",
      value: user.stats.streakDays || 0,
      icon: Award,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
      description: "Consecutive days of learning",
      key: "streakDays",
      suffix: "days"
    },
    {
      title: "Study Time",
      value: Math.round((user.stats.totalStudyTime || 0) / 60),
      icon: Clock,
      color: "text-green-600",
      bgColor: "bg-green-100",
      description: "Total hours spent learning",
      key: "totalStudyTime",
      suffix: "hrs"
    },
    {
      title: "Subjects",
      value: user.stats.subjectsExpertise || 0,
      icon: BookOpen,
      color: "text-indigo-600",
      bgColor: "bg-indigo-100",
      description: "Subjects you're studying",
      key: "subjectsExpertise"
    }
  ]

  const teacherStats = [
    {
      title: "Students Connected",
      value: user.stats.studentsConnected || 0,
      icon: Users,
      color: "text-accent",
      bgColor: "bg-accent/10",
      description: "Students you've helped",
      key: "studentsConnected"
    },
    {
      title: "Doubts Answered",
      value: user.stats.doubtsAnswered || 0,
      icon: MessageCircle,
      color: "text-green-600",
      bgColor: "bg-green-100",
      description: "Questions you've resolved",
      key: "doubtsAnswered"
    },
    {
      title: "Notes Uploaded",
      value: user.stats.notesUploaded || 0,
      icon: Upload,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      description: "Study materials shared",
      key: "notesUploaded"
    },
    {
      title: "Helpful Ratings",
      value: user.stats.helpfulRatings || 0,
      icon: Award,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
      description: "Positive feedback received",
      key: "helpfulRatings"
    },
    {
      title: "Avg Response Time",
      value: user.stats.averageResponseTime || 0,
      icon: Clock,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      description: "How quickly you help students",
      key: "averageResponseTime",
      suffix: "min"
    },
    {
      title: "Subject Expertise",
      value: user.stats.subjectsExpertise || 0,
      icon: Brain,
      color: "text-indigo-600",
      bgColor: "bg-indigo-100",
      description: "Subjects you teach",
      key: "subjectsExpertise"
    }
  ]

  const stats = user.role === "student" ? studentStats : teacherStats
  const isOwnProfile = authUser?.id === user.id

  const getTrendIcon = (trend: 'up' | 'down' | 'neutral') => {
    if (trend === 'up') return <TrendingUp className="h-3 w-3 text-green-500" />
    if (trend === 'down') return <TrendingUp className="h-3 w-3 text-red-500 rotate-180" />
    return null
  }

  const formatValue = (value: number, suffix?: string) => {
    if (suffix) {
      return `${value.toLocaleString()}${suffix}`
    }
    return value.toLocaleString()
  }

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-heading font-semibold">
          {isOwnProfile ? 'Your Statistics' : `${user.role === 'student' ? 'Student' : 'Teacher'} Stats`}
        </h2>
        
        {isOwnProfile && (
          <div className="flex gap-1">
            {(['week', 'month', 'all'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setTimeframe(period)}
                className={`px-3 py-1 text-xs rounded-md transition-colors ${
                  timeframe === period
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {period === 'all' ? 'All Time' : `This ${period}`}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          const comparison = comparisons[stat.key]
          
          return (
            <Card 
              key={index} 
              className="border-border hover:border-primary/30 transition-all duration-300 hover:shadow-md"
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline justify-between">
                  <div className="text-2xl font-bold">
                    {formatValue(stat.value, stat.suffix)}
                  </div>
                  
                  {isOwnProfile && comparison && (
                    <div className="flex items-center gap-1">
                      {getTrendIcon(comparison.trend)}
                      <span className={`text-xs font-medium ${
                        comparison.trend === 'up' ? 'text-green-600' : 
                        comparison.trend === 'down' ? 'text-red-600' : 
                        'text-muted-foreground'
                      }`}>
                        {comparison.percentChange > 0 ? '+' : ''}{comparison.percentChange}%
                      </span>
                    </div>
                  )}
                </div>
                
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.description}
                </p>
                
                {/* Achievement badges for high performers */}
                {isOwnProfile && (
                  <div className="flex gap-1 mt-2">
                    {stat.value >= 100 && (
                      <Badge variant="secondary" className="text-xs">
                        Century Club
                      </Badge>
                    )}
                    {stat.key === 'streakDays' && stat.value >= 7 && (
                      <Badge variant="secondary" className="text-xs">
                        Week Warrior
                      </Badge>
                    )}
                    {stat.key === 'helpfulRatings' && stat.value >= 50 && (
                      <Badge variant="secondary" className="text-xs">
                        Super Helper
                      </Badge>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
      
      {/* Motivational message */}
      {isOwnProfile && (
        <div className="mt-4 p-4 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground text-center">
            {user.role === "student" 
              ? "🎯 Keep up the great work! Every question asked and flashcard reviewed brings you closer to mastery."
              : "👏 Thank you for making a difference! Your guidance helps students achieve their dreams."
            }
          </p>
        </div>
      )}
    </div>
  )
}