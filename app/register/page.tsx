import Link from "next/link"
import { Suspense } from "react"
import { RegisterForm } from "@/components/register-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GraduationCap, ArrowLeft, Loader2 } from "lucide-react"
import { PublicRoute } from "@/components/auth/PublicRoute"

function RegisterFormFallback() {
  return (
    <div className="flex items-center justify-center py-8">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  )
}

export default function RegisterPage() {
  return (
    <PublicRoute> 
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Back to Home */}
          <Button variant="ghost" className="mb-6" asChild>
            <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>

        {/* Register Card */}
        <Card className="border-border">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <GraduationCap className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-2xl font-heading">Join EduBridge</CardTitle>
            <CardDescription>Create your account and start learning</CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<RegisterFormFallback />}>
              <RegisterForm />
            </Suspense>

            {/* Login Link */}
            <p className="text-center text-sm text-muted-foreground mt-6">
              Already have an account?{" "}
              <Link href="/login" className="text-primary hover:underline font-medium">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
    </PublicRoute>
  )
}
