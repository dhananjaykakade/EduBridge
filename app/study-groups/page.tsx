"use client"
import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { MobileNav } from "@/components/mobile-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  Users, 
  Search, 
  Plus, 
  Calendar, 
  Clock,
  BookOpen,
  MessageSquare,
  TrendingUp,
  Star,
  UserPlus,
  Video
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface StudyGroup {
  id: string
  name: string
  subject: string
  description: string
  members: number
  maxMembers: number
  schedule: string
  level: 'beginner' | 'intermediate' | 'advanced'
  status: 'active' | 'full' | 'archived'
  avatar?: string
  nextSession?: string
  tags: string[]
}

export default function StudyGroupsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newGroup, setNewGroup] = useState({
    name: '',
    subject: '',
    description: '',
    maxMembers: '10',
    schedule: ''
  })

  const [studyGroups] = useState<StudyGroup[]>([
    {
      id: '1',
      name: 'Advanced Calculus Study Circle',
      subject: 'Mathematics',
      description: 'Deep dive into differential and integral calculus with weekly problem-solving sessions',
      members: 8,
      maxMembers: 12,
      schedule: 'Wednesdays 6 PM',
      level: 'advanced',
      status: 'active',
      nextSession: '2025-01-15T18:00:00',
      tags: ['Calculus', 'Problem Solving', 'Weekly']
    },
    {
      id: '2',
      name: 'Physics Fundamentals',
      subject: 'Physics',
      description: 'Master the basics of mechanics and thermodynamics together',
      members: 12,
      maxMembers: 12,
      schedule: 'Mondays 5 PM',
      level: 'beginner',
      status: 'full',
      nextSession: '2025-01-13T17:00:00',
      tags: ['Mechanics', 'Thermodynamics', 'Beginners']
    },
    {
      id: '3',
      name: 'Chemistry Lab Prep',
      subject: 'Chemistry',
      description: 'Prepare for lab experiments and understand chemical reactions',
      members: 6,
      maxMembers: 10,
      schedule: 'Fridays 4 PM',
      level: 'intermediate',
      status: 'active',
      nextSession: '2025-01-17T16:00:00',
      tags: ['Lab', 'Experiments', 'Reactions']
    },
    {
      id: '4',
      name: 'English Literature Club',
      subject: 'English',
      description: 'Discuss classic and modern literature, improve writing skills',
      members: 5,
      maxMembers: 8,
      schedule: 'Tuesdays 7 PM',
      level: 'intermediate',
      status: 'active',
      nextSession: '2025-01-14T19:00:00',
      tags: ['Literature', 'Writing', 'Discussion']
    }
  ])

  const handleCreateGroup = () => {
    if (!newGroup.name || !newGroup.subject || !newGroup.description) return
    
    // In real app, this would call API to create group
    setNewGroup({ name: '', subject: '', description: '', maxMembers: '10', schedule: '' })
    setIsCreateDialogOpen(false)
  }

  const filteredGroups = studyGroups.filter(group =>
    group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    group.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    group.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-chart-2/10 text-chart-2 border-chart-2/20'
      case 'intermediate': return 'bg-chart-4/10 text-chart-4 border-chart-4/20'
      case 'advanced': return 'bg-destructive/10 text-destructive border-destructive/20'
      default: return 'bg-muted text-muted-foreground'
    }
  }

  const myGroups = studyGroups.filter(g => g.id === '1' || g.id === '4')
  const availableGroups = studyGroups.filter(g => g.status === 'active' && g.id !== '1' && g.id !== '4')

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />
      
      <main className="container mx-auto px-4 py-6 pt-24 md:pt-28">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-heading font-bold flex items-center gap-3">
              <Users className="h-8 w-8 text-primary" />
              Study Groups
            </h1>
            <p className="text-muted-foreground mt-1">Join or create study groups to learn together</p>
          </div>
          
          <div className="flex gap-3">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search groups..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 md:mr-2" />
                  <span className="hidden md:inline">Create Group</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Study Group</DialogTitle>
                  <DialogDescription>Start a new study group and invite others to join</DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="groupName">Group Name</Label>
                    <Input
                      id="groupName"
                      placeholder="e.g., Advanced Physics Study Circle"
                      value={newGroup.name}
                      onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      placeholder="Physics, Mathematics, etc."
                      value={newGroup.subject}
                      onChange={(e) => setNewGroup({ ...newGroup, subject: e.target.value })}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="What will your group focus on?"
                      value={newGroup.description}
                      onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="maxMembers">Max Members</Label>
                      <Input
                        id="maxMembers"
                        type="number"
                        placeholder="10"
                        value={newGroup.maxMembers}
                        onChange={(e) => setNewGroup({ ...newGroup, maxMembers: e.target.value })}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="schedule">Schedule</Label>
                      <Input
                        id="schedule"
                        placeholder="e.g., Mondays 5 PM"
                        value={newGroup.schedule}
                        onChange={(e) => setNewGroup({ ...newGroup, schedule: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleCreateGroup}>Create Group</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col gap-1">
                <div className="text-2xl font-bold">{myGroups.length}</div>
                <div className="text-sm text-muted-foreground">My Groups</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col gap-1">
                <div className="text-2xl font-bold">{studyGroups.length}</div>
                <div className="text-sm text-muted-foreground">Total Groups</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col gap-1">
                <div className="text-2xl font-bold">24</div>
                <div className="text-sm text-muted-foreground">Hours/Week</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col gap-1">
                <div className="text-2xl font-bold">15</div>
                <div className="text-sm text-muted-foreground">Sessions</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* My Groups Section */}
        {myGroups.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Star className="h-5 w-5 text-chart-4" />
              My Groups
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {myGroups.map((group) => (
                <Card key={group.id} className="border-primary/20 hover:border-primary/40 transition-colors">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex gap-3 flex-1">
                        <Avatar className="h-12 w-12">
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                            {group.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <CardTitle className="text-lg">{group.name}</CardTitle>
                          <CardDescription className="mt-1">{group.subject}</CardDescription>
                        </div>
                      </div>
                      <Badge className={getLevelColor(group.level)}>
                        {group.level}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">{group.description}</p>
                    
                    <div className="flex flex-wrap gap-2">
                      {group.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="flex items-center justify-between pt-3 border-t">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span>{group.members}/{group.maxMembers}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>{group.schedule}</span>
                        </div>
                      </div>
                    </div>
                    
                    {group.nextSession && (
                      <div className="flex gap-2 pt-2">
                        <Button className="flex-1" size="sm">
                          <Video className="h-4 w-4 mr-2" />
                          Join Session
                        </Button>
                        <Button variant="outline" size="sm">
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Chat
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Available Groups */}
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Available Groups
          </h2>
          
          {filteredGroups.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-12 text-center">
                <Users className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Groups Found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery ? 'Try a different search term' : 'Be the first to create a study group!'}
                </p>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Study Group
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {availableGroups.map((group) => (
                <Card key={group.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-muted font-semibold">
                          {group.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <Badge className={getLevelColor(group.level)}>
                        {group.level}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg">{group.name}</CardTitle>
                    <CardDescription>{group.subject}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground line-clamp-2">{group.description}</p>
                    
                    <div className="flex flex-wrap gap-1">
                      {group.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="flex items-center gap-3 text-sm text-muted-foreground pt-2 border-t">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span>{group.members}/{group.maxMembers}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span className="truncate">{group.schedule}</span>
                      </div>
                    </div>
                    
                    <Button 
                      className="w-full" 
                      variant={group.status === 'full' ? 'secondary' : 'default'}
                      disabled={group.status === 'full'}
                    >
                      {group.status === 'full' ? (
                        <>Full</>
                      ) : (
                        <>
                          <UserPlus className="h-4 w-4 mr-2" />
                          Join Group
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      
      <MobileNav />
    </div>
  )
}
