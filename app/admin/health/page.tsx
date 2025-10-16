import { HealthDashboard } from "@/components/health-dashboard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Activity } from "lucide-react";

export default function HealthPage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Activity className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">EduBridge Health Monitor</h1>
              <p className="text-muted-foreground">
                Real-time monitoring of system health and database connectivity
              </p>
            </div>
          </div>
        </div>

        {/* Quick Access Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Quick Health Check</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground space-y-1">
                <div>• GET /api/health - Overall system status</div>
                <div>• GET /api/health/database - Database details</div>
                <div>• POST /api/health/database - Extended diagnostics</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Status Codes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground space-y-1">
                <div>• 200 - Healthy</div>
                <div>• 207 - Degraded (partial issues)</div>
                <div>• 503 - Unhealthy (service down)</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Auto Refresh</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground space-y-1">
                <div>• Dashboard updates every 30s</div>
                <div>• Manual refresh available</div>
                <div>• Real-time status indicators</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Health Dashboard */}
        <HealthDashboard />

        {/* Footer */}
        <div className="mt-8 pt-6 border-t">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span>EduBridge System Health Monitor</span>
            </div>
            <div>
              Version 1.0.0 • Built for monitoring and diagnostics
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
