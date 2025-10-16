import { VerificationQueue } from "@/components/verification-queue"
import { MobileNav } from "@/components/mobile-nav"

export default function VerificationPage() {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto p-4 pt-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-heading font-bold">AI Response Verification</h1>
          <p className="text-muted-foreground">Review and verify AI responses before they reach students</p>
        </div>

        <VerificationQueue />
      </div>
      <MobileNav />
    </div>
  )
}
