"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { Navbar } from "@/components/navbar"
import { MobileNav } from "@/components/mobile-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { 
  Users, 
  Search, 
  MessageCircle, 
  BookOpen, 
  TrendingUp, 
  Clock,
  Filter,
  ArrowUpDown,
  MoreVertical,
  Mail,
  Eye,
  Loader2,
  UserCheck,
  UserX,
  GraduationCap
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { supabase } from "@/lib/supabaseClient"
import { FullScreenEducationalLoader } from "@/components/ui/educational-loader"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface Student {
  id: string
  anonymous_name: string
  subjects: string[]
  created_at: string
  last_active?: string
  total_messages: number
  questions_asked: number
  engagement_score: number
  status: 'active' | 'inactive'
}

export default function StudentsPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [students, setStudents] = useState<Student[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterSubject, setFilterSubject] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("recent")

  useEffect(() => {
    if (user && user.role === 'teacher') {
      loadStudents()
    }
  }, [user])

  const loadStudents = async () => {
    if (!user || user.role !== 'teacher') return

    try {
      setIsLoading(true)
      const teacherSubjects = user.subjects || []

      // Get all messages for teacher's subjects
      const { data: messages, error: messagesError } = await supabase
        .from("messages")
        .select("sender_id, subject, created_at, is_from_ai")
        .in("subject", teacherSubjects)
        .eq("is_from_ai", false)
        .order("created_at", { ascending: false })

      if (messagesError) {
        console.error("Error loading messages:", messagesError)
        return
      }

      // Group by student
      const studentMap = new Map<string, any>()
      messages?.forEach(msg => {
        if (!msg.sender_id) return

        if (!studentMap.has(msg.sender_id)) {
          studentMap.set(msg.sender_id, {
            id: msg.sender_id,
            subjects: new Set([msg.subject]),
            total_messages: 0,
            questions_asked: 0,
            last_active: msg.created_at,
            first_message: msg.created_at
          })
        }

        const student = studentMap.get(msg.sender_id)
        student.subjects.add(msg.subject)
        student.total_messages++
        student.questions_asked++
        
        // Update last active if more recent
        if (new Date(msg.created_at) > new Date(student.last_active)) {
          student.last_active = msg.created_at
        }
      })

      // Fetch student details
      const studentIds = Array.from(studentMap.keys())
      if (studentIds.length > 0) {
        const response = await fetch('/api/users/names', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userIds: studentIds })
        })

        const { users: studentsData } = await response.json()

        const formattedStudents: Student[] = studentsData?.map((s: any) => {
          const studentData = studentMap.get(s.id)
          const lastActiveDate = new Date(studentData.last_active)
          const daysSinceActive = Math.floor(
            (Date.now() - lastActiveDate.getTime()) / (1000 * 60 * 60 * 24)
          )
          
          return {
            id: s.id,
            anonymous_name: s.anonymous_name || 'Anonymous Student',
            subjects: Array.from(studentData.subjects),
            created_at: studentData.first_message,
            last_active: studentData.last_active,
            total_messages: studentData.total_messages,
            questions_asked: studentData.questions_asked,
            engagement_score: Math.min(100, studentData.total_messages * 5),
            status: daysSinceActive < 7 ? 'active' : 'inactive'
          }
        }) || []

        setStudents(formattedStudents)
      }
    } catch (err) {
      console.error("Error loading students:", err)
    } finally {
      setIsLoading(false)
    }
  }

  const getFilteredAndSortedStudents = () => {
    let filtered = students

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(s => 
        s.anonymous_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.subjects.some(subj => subj.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    }

    // Subject filter
    if (filterSubject !== "all") {
      filtered = filtered.filter(s => s.subjects.includes(filterSubject))
    }

    // Status filter
    if (filterStatus !== "all") {
      filtered = filtered.filter(s => s.status === filterStatus)
    }

    // Sort
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "recent":
          return new Date(b.last_active || 0).getTime() - new Date(a.last_active || 0).getTime()
        case "engagement":
          return b.engagement_score - a.engagement_score
        case "messages":
          return b.total_messages - a.total_messages
        case "name":
          return a.anonymous_name.localeCompare(b.anonymous_name)
        default:
          return 0
      }
    })

    return sorted
  }

  const formatLastActive = (dateString?: string) => {
    if (!dateString) return "Never"
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  const getEngagementColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-50 border-green-200"
    if (score >= 50) return "text-yellow-600 bg-yellow-50 border-yellow-200"
    return "text-orange-600 bg-orange-50 border-orange-200"
  }

  const allSubjects = user?.subjects || []
  const filteredStudents = getFilteredAndSortedStudents()

  if (authLoading || isLoading) {
    return <FullScreenEducationalLoader message="Loading your students..." />
  }

  return (
    <ProtectedRoute requiredRole="teacher">
      <div className="min-h-screen bg-background">
        <Navbar />

        <main className="container mx-auto px-4 py-6 pb-20 md:pb-6 mt-16">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-heading font-bold text-foreground mb-2">
                  My Students
                </h1>
                <p className="text-muted-foreground">
                  Manage and track student engagement across all subjects
                </p>
              </div>
              <div className="hidden md:flex items-center gap-2">
                <Badge variant="outline" className="text-sm">
                  <Users className="h-3 w-3 mr-1" />
                  {filteredStudents.length} Students
                </Badge>
                <Badge variant="outline" className="text-sm">
                  <UserCheck className="h-3 w-3 mr-1" />
                  {filteredStudents.filter(s => s.status === 'active').length} Active
                </Badge>
              </div>
            </div>

            {/* Filters and Search */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search students by name or subject..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="flex gap-2">
                <Select value={filterSubject} onValueChange={setFilterSubject}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="All Subjects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Subjects</SelectItem>
                    {allSubjects.map(subject => (
                      <SelectItem key={subject} value={subject}>
                        {subject}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recent">Most Recent</SelectItem>
                    <SelectItem value="engagement">Engagement</SelectItem>
                    <SelectItem value="messages">Messages</SelectItem>
                    <SelectItem value="name">Name</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Students</p>
                    <p className="text-2xl font-bold">{students.length}</p>
                  </div>
                  <Users className="h-8 w-8 text-blue-500 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Students</p>
                    <p className="text-2xl font-bold text-green-600">
                      {students.filter(s => s.status === 'active').length}
                    </p>
                  </div>
                  <UserCheck className="h-8 w-8 text-green-500 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Questions</p>
                    <p className="text-2xl font-bold">
                      {students.reduce((sum, s) => sum + s.questions_asked, 0)}
                    </p>
                  </div>
                  <MessageCircle className="h-8 w-8 text-purple-500 opacity-20" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Engagement</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {students.length > 0 
                        ? Math.round(students.reduce((sum, s) => sum + s.engagement_score, 0) / students.length)
                        : 0}%
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-orange-500 opacity-20" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Students List */}
          {filteredStudents.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No Students Found</h3>
                <p className="text-muted-foreground">
                  {searchQuery || filterSubject !== "all" || filterStatus !== "all"
                    ? "Try adjusting your filters or search query."
                    : "Students will appear here once they start asking questions."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredStudents.map((student) => (
                <Card key={student.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <Avatar className="h-12 w-12">
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                            {student.anonymous_name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-lg">
                              {student.anonymous_name}
                            </h3>
                            <Badge 
                              variant={student.status === 'active' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {student.status}
                            </Badge>
                          </div>

                          <div className="flex flex-wrap gap-2 mb-3">
                            {student.subjects.map((subject, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                <BookOpen className="h-3 w-3 mr-1" />
                                {subject}
                              </Badge>
                            ))}
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground text-xs">Total Messages</p>
                              <p className="font-semibold">{student.total_messages}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground text-xs">Questions Asked</p>
                              <p className="font-semibold">{student.questions_asked}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground text-xs">Last Active</p>
                              <p className="font-semibold flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatLastActive(student.last_active)}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground text-xs">Engagement</p>
                              <Badge 
                                variant="outline" 
                                className={`text-xs font-semibold ${getEngagementColor(student.engagement_score)}`}
                              >
                                {student.engagement_score}%
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/teacher-chat?student=${student.id}`)}
                        >
                          <MessageCircle className="h-4 w-4 md:mr-2" />
                          <span className="hidden md:inline">View Chat</span>
                        </Button>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => router.push(`/teacher-chat?student=${student.id}`)}>
                              <MessageCircle className="h-4 w-4 mr-2" />
                              View Conversations
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Eye className="h-4 w-4 mr-2" />
                              View Activity
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </main>

        <MobileNav />
      </div>
    </ProtectedRoute>
  )
}
