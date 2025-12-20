"use client"

import { useState, useEffect } from "react"
import { Navbar } from "@/components/navbar"
import { useAuth } from "@/contexts/AuthContext"
import { MobileNav } from "@/components/mobile-nav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Loader2, UploadCloud, FileText, Search, Filter, 
  Star, Download, X, CheckCircle, ImageIcon, Bookmark, BookmarkCheck
} from "lucide-react"
import { toast } from "sonner"

interface Note {
  id: string
  title: string
  subject: string
  description?: string
  file_url: string
  file_size: number
  file_type: string
  pages: number
  author: string
  uploaded_by: {
    id: string
    full_name: string
    anonymous_name?: string
  }
  downloads: number
  views: number
  rating: number
  total_ratings?: number
  thumbnail_url?: string
  featured?: boolean
  created_at: string
}

interface Notes{
  notes: Note[]
}

export default function NotesPage() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState("browse")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSubject, setSelectedSubject] = useState("All")
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [filePreview, setFilePreview] = useState(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [bookmarkedNotes, setBookmarkedNotes] = useState(new Set<string>())
  const [token, setToken] = useState<string | null>(null)

  // Form state
  const [noteTitle, setNoteTitle] = useState("")
  const [subject, setSubject] = useState("")
  const [description, setDescription] = useState("")
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({
    noteTitle: "",
    subject: "",
    file: ""
  })

  const subjects = ["All", "Mathematics", "Physics", "Chemistry", "Biology", "Computer Science"]

  // Validation function
  const validateForm = () => {
    const newErrors = {
      noteTitle: "",
      subject: "",
      file: ""
    }

    // Title validation
    if (!noteTitle.trim()) {
      newErrors.noteTitle = "Note title is required"
    } else if (noteTitle.trim().length < 3) {
      newErrors.noteTitle = "Title must be at least 3 characters long"
    } else if (noteTitle.trim().length > 100) {
      newErrors.noteTitle = "Title must be less than 100 characters"
    }

    // Subject validation
    if (!subject) {
      newErrors.subject = "Please select a subject"
    }

    // File validation
    if (!file) {
      newErrors.file = "Please select a file to upload"
    }

    setErrors(newErrors)
    return !newErrors.noteTitle && !newErrors.subject && !newErrors.file
  }

  // Fetch notes from API
  useEffect(() => {
    const fetchNotes = async () => {
      try {
        setLoading(true)
        const params = new URLSearchParams()
        if (selectedSubject !== "All") params.append("subject", selectedSubject)
        if (searchQuery) params.append("search", searchQuery)
        
        const response = await fetch(`/api/notes?${params.toString()}`)
        if (!response.ok) throw new Error("Failed to fetch notes")
        
        const data = await response.json()
        setNotes(data.notes || [])
      } catch (error) {
        console.error("Failed to fetch notes:", error)
        toast.error("Failed to load notes")
      } finally {
        setLoading(false)
      }
    }

    fetchNotes()
  }, [searchQuery, selectedSubject])

  // Fetch user's bookmarks
  useEffect(() => {
    const fetchBookmarks = async () => {
      if (!user) return
const token = localStorage.getItem("auth_token")
console.log("Fetched token:", token)
      setToken(token)      
      try {
        const response = await fetch('/api/users/me/bookmarks', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        
        if (response.ok) {
          const data = await response.json()
          const bookmarkedIds = new Set(data.notes.map(note => note.id))
          setBookmarkedNotes(bookmarkedIds)
        }
      } catch (error) {
        console.error("Failed to fetch bookmarks:", error)
      }
    }

    fetchBookmarks()
  }, [user, token])

  // Filter notes based on search and subject
  useEffect(() => {
    let result = notes
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(note => 
        note.title.toLowerCase().includes(query) || 
        note.subject.toLowerCase().includes(query) ||
        note.author.toLowerCase().includes(query)
      )
    }
    
    if (selectedSubject !== "All") {
      result = result.filter(note => note.subject === selectedSubject)
    }
    
    setFilteredNotes(result)
  }, [searchQuery, selectedSubject, notes])

  const handleCloudinaryUpload = async (file) => {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("upload_preset", process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "")

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/auto/upload`,
      { method: "POST", body: formData }
    )
    
    if (!res.ok) throw new Error("Cloudinary upload failed")

    const data = await res.json()
    return {
      url: data.secure_url,
      size: data.bytes,
      format: data.format
    }
  }

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      // Clear previous file error
      setErrors(prev => ({ ...prev, file: "" }))

      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
      if (!allowedTypes.includes(selectedFile.type)) {
        setErrors(prev => ({ ...prev, file: "Please upload a PDF, DOC, DOCX, or TXT file" }))
        toast.error("Invalid file type. Please upload PDF, DOC, DOCX, or TXT files only")
        return
      }

      // Check file size (max 10MB)
      const maxSize = 10 * 1024 * 1024 // 10MB in bytes
      if (selectedFile.size > maxSize) {
        setErrors(prev => ({ ...prev, file: "File size must be less than 10MB" }))
        toast.error("File size must be less than 10MB")
        return
      }
      
      setFile(selectedFile)
      
      // Create a preview for images (if accidentally uploaded)
      if (selectedFile.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (e) => setFilePreview(e.target.result)
        reader.readAsDataURL(selectedFile)
      } else {
        setFilePreview(null)
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate form
    if (!validateForm()) {
      toast.error("Please fix the errors in the form")
      return
    }

    setUploading(true)
    setSuccess(false)

    try {
      if (!user || !token) {
        toast.error("Please login to upload notes")
        return
      }

      // Upload to Cloudinary
      const cloudinaryData = await handleCloudinaryUpload(file)
      
      if (!cloudinaryData.url) throw new Error("No file URL generated")

      // Send to backend API
      const res = await fetch("/api/notes/upload", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          title: noteTitle,
          subject,
          description,
          file_url: cloudinaryData.url,
          file_size: cloudinaryData.size,
          file_type: cloudinaryData.format,
          pages: 0, // You could extract this from PDF if needed
          author: user.fullName || user.email,
          user_id: user.id,
        }),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || "Upload failed")
      }

      const newNote = await res.json()
      
      // Update local state with the new note
      setNotes(prevNotes => [newNote, ...prevNotes])
      
      setSuccess(true)
      setNoteTitle("")
      setSubject("")
      setDescription("")
      setFile(null)
      setFilePreview(null)
      setErrors({ noteTitle: "", subject: "", file: "" })
      
      toast.success("Notes uploaded successfully!")
      
      // Reset form after success
      setTimeout(() => {
        setSuccess(false)
        setActiveTab("browse")
      }, 2000)
    } catch (err) {
      console.error(err)
      toast.error(err.message || "Upload failed. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  const handleDownload = async (noteId, noteTitle) => {
    try {
      // Get the note to download
      const note = notes.find(n => n.id === noteId)
      if (!note) return
      
      // Track download in backend
      if (token) {
        await fetch(`/api/notes/${noteId}/download`, {
          method: "POST",
          headers: { 
            "Authorization": `Bearer ${token}`
          },
        })
      }
      
      // Update download count in UI
      setNotes(prevNotes => 
        prevNotes.map(note => 
          note.id === noteId 
            ? { ...note, downloads: (note.downloads || 0) + 1 } 
            : note
        )
      )
      
      // Create download link
      const link = document.createElement('a')
      link.href = note.file_url
      link.download = `${noteTitle.replace(/\s+/g, '_')}.${note.file_type || 'pdf'}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      toast.success("Download started!")
    } catch (error) {
      console.error("Download failed:", error)
      toast.error("Download failed. Please try again.")
    }
  }

  const handleBookmark = async (noteId) => {
    if (!user || !token) {
      toast.error("Please login to bookmark notes")
      return
    }
    
    try {
      const response = await fetch(`/api/notes/${noteId}/bookmark`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
      })
      
      if (response.ok) {
        const data = await response.json()
        
        // Update bookmarked state
        if (data.bookmarked) {
          setBookmarkedNotes(prev => new Set([...prev, noteId]))
          toast.success("Note bookmarked!")
        } else {
          setBookmarkedNotes(prev => {
            const newSet = new Set(prev)
            newSet.delete(noteId)
            return newSet
          })
          toast.success("Bookmark removed!")
        }
      }
    } catch (error) {
      console.error("Bookmark operation failed:", error)
      toast.error("Failed to update bookmark")
    }
  }

  const handleRateNote = async (noteId, rating) => {
    if (!user || !token) {
      toast.error("Please login to rate notes")
      return
    }
    
    try {
      const response = await fetch(`/api/notes/${noteId}/rate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ rating }),
      })
      
      if (response.ok) {
        toast.success("Rating submitted!")
        
        // Update local state with new rating
        setNotes(prevNotes => 
          prevNotes.map(note => {
            if (note.id === noteId) {
              // This is a simplified update - in a real app you'd want to recalculate the average
              const newRating = ((note.rating || 0) * (note.total_ratings || 0) + rating) / ((note.total_ratings || 0) + 1)
              return {
                ...note,
                rating: parseFloat(newRating.toFixed(1)),
                total_ratings: (note.total_ratings || 0) + 1
              }
            }
            return note
          })
        )
      }
    } catch (error) {
      console.error("Rating failed:", error)
      toast.error("Failed to submit rating")
    }
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar/>
      <div className="max-w-6xl mx-auto p-4 pt-24 md:pt-28">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2 text-primary">
            Study Notes Repository
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Access high-quality notes from top educators or contribute your own to help others learn
          </p>
        </div>
        {/* Tabs for Browse/Upload */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className={`grid w-full max-w-md mx-auto ${user?.role === 'student' ? 'grid-cols-1' : 'grid-cols-2'}`}>
            <TabsTrigger value="browse">Browse Notes</TabsTrigger>
            {user?.role !== 'student' && (
              <TabsTrigger value="upload" disabled={!user}>
                Upload Notes
              </TabsTrigger>
            )}
          </TabsList>

          {/* Browse Tab Content */}
          <TabsContent value="browse" className="mt-6">
            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search notes by title, subject or author..."
                  className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Filters
              </Button>
            </div>

            {/* Subject Filters */}
            <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
              {subjects.map((subjectItem) => (
                <Badge
                  key={subjectItem}
                  variant={selectedSubject === subjectItem ? "default" : "outline"}
                  className="whitespace-nowrap cursor-pointer px-3 py-1 transition-all"
                  onClick={() => setSelectedSubject(subjectItem)}
                >
                  {subjectItem}
                </Badge>
              ))}
            </div>

            {/* Loading State */}
            {loading && (
              <div className="text-center py-12">
                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                <p className="text-muted-foreground">Loading notes...</p>
              </div>
            )}

            {/* Notes Grid */}
            {!loading && filteredNotes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredNotes.map((note) => (
                  <Card
                    key={note.id}
                    className="border-border overflow-hidden hover:shadow-lg transition-all duration-300 group relative"
                  >
                    {/* Bookmark Button */}
                    {user && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 z-10 bg-background/80 backdrop-blur-sm rounded-full h-8 w-8"
                        onClick={() => handleBookmark(note.id)}
                      >
                        {bookmarkedNotes.has(note.id) ? (
                          <BookmarkCheck className="h-4 w-4 fill-primary text-primary" />
                        ) : (
                          <Bookmark className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                    
                    <div className="h-32 bg-blue-50 relative overflow-hidden">
                      {note.thumbnail_url ? (
                        <img 
                          src={note.thumbnail_url} 
                          alt={note.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-muted">
                          <FileText className="h-12 w-12 text-muted-foreground" />
                        </div>
                      )}
                      {note.featured && (
                        <Badge className="absolute top-2 left-2 bg-accent/90 backdrop-blur-sm">
                          Featured
                        </Badge>
                      )}
                    </div>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg font-heading leading-tight line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                            {note.title}
                          </CardTitle>
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="text-xs">
                              {note.subject}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {note.pages} pages
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>By {note.author}</span>
                          <span>{new Date(note.created_at).toLocaleDateString()}</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-primary text-primary" />
                              <span>{note.rating || 0}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Download className="h-4 w-4 text-muted-foreground" />
                              <span>{(note.downloads || 0).toLocaleString()}</span>
                            </div>
                          </div>
                          <a 
                            href={note.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
                          >
                            <Download className="mr-2 h-4 w-4" />
                            Download
                          </a>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              !loading && (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No notes found</h3>
                  <p className="text-muted-foreground">
                    Try adjusting your search or filters to find what you're looking for.
                  </p>
                </div>
              )
            )}
          </TabsContent>

          {/* Upload Tab Content */}
          <TabsContent value="upload" className="mt-6">
            <Card className="max-w-2xl mx-auto shadow-lg border-0">
              <CardHeader className="text-center pb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <UploadCloud className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Share Your Knowledge</CardTitle>
                <p className="text-muted-foreground text-sm">
                  Upload study notes to help other students learn
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Title */}
                  <div>
                    <Label htmlFor="noteTitle">Note Title *</Label>
                    <Input
                      id="noteTitle"
                      placeholder="e.g., Calculus Fundamentals"
                      value={noteTitle}
                      onChange={(e) => {
                        setNoteTitle(e.target.value)
                        setErrors(prev => ({ ...prev, noteTitle: "" }))
                      }}
                      className={`mt-1 ${errors.noteTitle ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                    />
                    {errors.noteTitle && (
                      <p className="text-sm text-destructive mt-1">{errors.noteTitle}</p>
                    )}
                  </div>

                  {/* Subject */}
                  <div>
                    <Label htmlFor="subject">Subject *</Label>
                    <select
                      id="subject"
                      value={subject}
                      onChange={(e) => {
                        setSubject(e.target.value)
                        setErrors(prev => ({ ...prev, subject: "" }))
                      }}
                      className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 mt-1 ${errors.subject ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                    >
                      <option value="">Select a subject</option>
                      {subjects.filter(s => s !== "All").map(subject => (
                        <option key={subject} value={subject}>{subject}</option>
                      ))}
                    </select>
                    {errors.subject && (
                      <p className="text-sm text-destructive mt-1">{errors.subject}</p>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe what these notes cover and any important information..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="mt-1"
                      rows={3}
                    />
                  </div>

                  {/* File Upload */}
                  <div>
                    <Label htmlFor="file" className="flex items-center gap-2 mb-1">
                      <FileText className="h-4 w-4" />
                      Upload PDF or Document *
                    </Label>
                    
                    <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors hover:border-primary/50 ${errors.file ? 'border-destructive' : 'border-muted-foreground/25'}`}>
                      <input
                        type="file"
                        id="file"
                        accept=".pdf,.doc,.docx,.txt"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      
                      {file ? (
                        <div className="flex flex-col items-center">
                          <CheckCircle className="h-10 w-10 text-green-500 mb-2" />
                          <p className="font-medium">{file.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="mt-2"
                            onClick={() => {
                              setFile(null)
                              setFilePreview(null)
                            }}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Remove
                          </Button>
                        </div>
                      ) : (
                        <label htmlFor="file" className="cursor-pointer">
                          <div className="flex flex-col items-center">
                            <UploadCloud className="h-10 w-10 text-muted-foreground mb-3" />
                            <p className="font-medium">Drag and drop or click to upload</p>
                            <p className="text-sm text-muted-foreground mt-1">
                              PDF, DOC, DOCX, TXT (Max: 10MB)
                            </p>
                          </div>
                        </label>
                      )}
                    </div>
                    {errors.file && (
                      <p className="text-sm text-destructive mt-2">{errors.file}</p>
                    )}
                  </div>

                  {/* Submit */}
                  <div className="pt-2">
                    <Button 
                      type="submit" 
                      className="w-full relative overflow-hidden" 
                      disabled={uploading}
                      size="lg"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin mr-2" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <UploadCloud className="h-5 w-5 mr-2" />
                          Upload Notes
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Success Message */}
                  {success && (
                    <div className="rounded-md bg-green-50 p-4 mt-4">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <CheckCircle className="h-5 w-5 text-green-400" />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-green-800">
                            Notes uploaded successfully!
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      <MobileNav />
    </div>
  )
}