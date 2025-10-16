"use client"

import { useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Camera, GraduationCap, Shield, Mail, Calendar, Edit3 } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

interface ProfileHeaderProps {
  user: {
    id: string
    name: string
    nickname?: string
    email: string
    role: "student" | "teacher"
    avatar?: string
    subjects?: string[]
    joinedDate: string
    emailVerified?: boolean
    isActive?: boolean
  }
}

export function ProfileHeader({ user }: ProfileHeaderProps) {
  const [isEditingAvatar, setIsEditingAvatar] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const { user: authUser } = useAuth()

  const handleAvatarEdit = async () => {
    setIsEditingAvatar(true)
    
    // Create file input element
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file && authUser) {
        await handleAvatarUpload(file)
      }
    }
    input.click()
    
    setIsEditingAvatar(false)
  }

  const handleAvatarUpload = async (file: File) => {
    setIsUploading(true)
    
    try {
      const formData = new FormData()
      formData.append('avatar', file)
      formData.append('userId', user.id)

      const response = await fetch('/api/users/avatar', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: formData
      })

      if (response.ok) {
        const { avatarUrl } = await response.json()
        // You might want to update the user context or refetch user data here
        console.log('Avatar updated:', avatarUrl)
      } else {
        console.error('Failed to upload avatar')
      }
    } catch (error) {
      console.error('Avatar upload error:', error)
    } finally {
      setIsUploading(false)
    }
  }

  const getInitials = (name: string, nickname?: string) => {
    if (user.role === "student" && nickname) {
      return nickname.slice(0, 2).toUpperCase()
    }
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const formatJoinDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    })
  }

  const displayName = user.role === "student" && user.nickname ? user.nickname : user.name
  const showEmail = user.role === "teacher" || (user.role === "student" && authUser?.id === user.id)

  return (
    <div className="bg-card rounded-lg border border-border p-6 mb-6">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
        {/* Avatar Section */}
        <div className="relative">
          <Avatar className="h-24 w-24 border-2 border-primary/20">
            <AvatarImage
              src={user.avatar}
              alt={displayName}
            />
            <AvatarFallback className={`text-lg font-semibold ${
              user.role === "student" 
                ? "bg-primary/10 text-primary" 
                : "bg-accent/10 text-accent"
            }`}>
              {getInitials(user.name, user.nickname)}
            </AvatarFallback>
          </Avatar>
          
          {/* Only show avatar edit for own profile */}
          {authUser?.id === user.id && (
            <Button
              size="icon"
              variant="secondary"
              className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full border-2 border-background"
              onClick={handleAvatarEdit}
              disabled={isEditingAvatar || isUploading}
            >
              {isUploading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              ) : (
                <Camera className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>

        {/* User Info */}
        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
            <h1 className="text-2xl font-heading font-bold">{displayName}</h1>
            
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <Badge
                variant="secondary"
                className={`w-fit ${
                  user.role === "teacher"
                    ? "bg-accent/10 text-accent border-accent/20"
                    : "bg-primary/10 text-primary border-primary/20"
                }`}
              >
                {user.role === "teacher" ? (
                  <GraduationCap className="mr-1 h-3 w-3" />
                ) : (
                  <div className="mr-1 h-3 w-3 rounded-full bg-primary/50"></div>
                )}
                {user.role === "teacher" ? "Teacher" : "Student"}
              </Badge>
              
              {user.emailVerified && (
                <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                  <Shield className="mr-1 h-3 w-3" />
                  Verified
                </Badge>
              )}
              
              {!user.isActive && (
                <Badge variant="destructive">
                  Inactive
                </Badge>
              )}
            </div>
            
            {/* Edit Profile Button for own profile */}
            {authUser?.id === user.id && (
              <Button variant="outline" size="sm" className="ml-auto">
                <Edit3 className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
            )}
          </div>

          {/* Contact Info */}
          <div className="flex flex-col sm:flex-row gap-4 mb-3 text-sm text-muted-foreground">
            {showEmail && (
              <div className="flex items-center gap-1 justify-center sm:justify-start">
                <Mail className="h-4 w-4" />
                <span>{user.email}</span>
              </div>
            )}
            
            <div className="flex items-center gap-1 justify-center sm:justify-start">
              <Calendar className="h-4 w-4" />
              <span>Member since {formatJoinDate(user.joinedDate)}</span>
            </div>
          </div>

          {/* Real Name for Students (only show to own profile) */}
          {user.role === "student" && user.nickname && authUser?.id === user.id && (
            <p className="text-sm text-muted-foreground mb-3 italic">
              Real name: {user.name} (kept private)
            </p>
          )}

          {/* Subjects */}
          {user.subjects && user.subjects.length > 0 && (
            <div className="mb-3">
              <p className="text-sm font-medium text-muted-foreground mb-2">
                {user.role === "teacher" ? "Teaching:" : "Studying:"}
              </p>
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                {user.subjects.map((subject) => (
                  <Badge key={subject} variant="outline" className="text-xs">
                    {subject}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}