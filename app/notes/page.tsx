import { MobileNav } from "@/components/mobile-nav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileText, Download, Star, Search, Filter } from "lucide-react"

export default function NotesPage() {
  const notes = [
    {
      id: "1",
      title: "Quadratic Equations - Complete Guide",
      subject: "Mathematics",
      author: "Prof. Sharma",
      rating: 4.8,
      downloads: 1234,
      pages: 15,
      featured: true,
    },
    {
      id: "2",
      title: "Newton's Laws of Motion",
      subject: "Physics",
      author: "Dr. Patel",
      rating: 4.9,
      downloads: 987,
      pages: 12,
      featured: false,
    },
    {
      id: "3",
      title: "Organic Chemistry Basics",
      subject: "Chemistry",
      author: "Prof. Kumar",
      rating: 4.7,
      downloads: 756,
      pages: 20,
      featured: true,
    },
    {
      id: "4",
      title: "Cell Structure and Functions",
      subject: "Biology",
      author: "Dr. Singh",
      rating: 4.6,
      downloads: 543,
      pages: 18,
      featured: false,
    },
  ]

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <div className="max-w-4xl mx-auto p-4 pt-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-heading font-bold mb-2">Study Notes</h1>
          <p className="text-muted-foreground">Access high-quality notes from top teachers</p>
        </div>

        {/* Search and Filter */}
        <div className="flex gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search notes..."
              className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-lg focus:outline-none focus:border-primary"
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>

        {/* Subject Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {["All", "Mathematics", "Physics", "Chemistry", "Biology"].map((subject) => (
            <Badge
              key={subject}
              variant={subject === "All" ? "default" : "outline"}
              className="whitespace-nowrap cursor-pointer hover:bg-primary hover:text-primary-foreground"
            >
              {subject}
            </Badge>
          ))}
        </div>

        {/* Notes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {notes.map((note) => (
            <Card
              key={note.id}
              className="border-border hover:border-primary/30 transition-all duration-300 hover:shadow-lg"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg font-heading leading-tight mb-2">{note.title}</CardTitle>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">
                        {note.subject}
                      </Badge>
                      {note.featured && (
                        <Badge className="text-xs bg-accent/10 text-accent border-accent/20">Featured</Badge>
                      )}
                    </div>
                  </div>
                  <FileText className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>By {note.author}</span>
                    <span>{note.pages} pages</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-primary text-primary" />
                        <span>{note.rating}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Download className="h-4 w-4 text-muted-foreground" />
                        <span>{note.downloads}</span>
                      </div>
                    </div>
                    <Button size="sm">
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      <MobileNav />
    </div>
  )
}
