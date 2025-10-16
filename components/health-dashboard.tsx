"use client"

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, RefreshCw, CheckCircle, AlertTriangle, XCircle, Database, Server, Memory } from "lucide-react";
import { cn } from "@/lib/utils";

interface HealthStatus {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: string;
  services: {
    api: {
      status: 'operational' | 'degraded' | 'down';
      uptime: string;
      version: string;
    };
    database: {
      status: 'operational' | 'degraded' | 'down';
      url?: string;
    };
  };
  system: {
    memory: {
      used: number;
      total: number;
      percentage: number;
    };
    uptime: number;
    nodeVersion: string;
    platform: string;
  };
  responseTime: string;
  checks: {
    api: string;
    database: string;
    memory: string;
  };
}

interface DatabaseHealth {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: string;
  checks: {
    environment: {
      status: 'pass' | 'fail';
      message: string;
    };
    connection: {
      status: 'pass' | 'fail';
      message: string;
      responseTime?: number;
    };
    tables: {
      status: 'pass' | 'fail';
      message: string;
      details?: string[];
    };
    auth: {
      status: 'pass' | 'fail';
      message: string;
    };
  };
  responseTime: string;
}

export function HealthDashboard() {
  const [healthData, setHealthData] = useState<HealthStatus | null>(null);
  const [databaseData, setDatabaseData] = useState<DatabaseHealth | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchHealthData = async () => {
    setIsLoading(true);
    try {
      // Fetch general health
      const healthResponse = await fetch('/api/health');
      const health = await healthResponse.json();
      setHealthData(health);

      // Fetch detailed database health
      const dbResponse = await fetch('/api/health/database');
      const dbHealth = await dbResponse.json();
      setDatabaseData(dbHealth);

      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to fetch health data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHealthData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchHealthData, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'operational':
      case 'pass':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'degraded':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'unhealthy':
      case 'down':
      case 'fail':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variant = status === 'healthy' || status === 'operational' || status === 'pass' 
      ? 'default' 
      : status === 'degraded' 
      ? 'secondary' 
      : 'destructive';
    
    return (
      <Badge variant={variant} className="capitalize">
        {status}
      </Badge>
    );
  };

  if (isLoading && !healthData) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading health status...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">System Health Dashboard</h2>
          <p className="text-muted-foreground">
            Monitor the health and status of EduBridge services
          </p>
        </div>
        <Button 
          onClick={fetchHealthData} 
          disabled={isLoading}
          variant="outline"
          size="sm"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          Refresh
        </Button>
      </div>

      {/* Overall Status */}
      {healthData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getStatusIcon(healthData.status)}
              Overall System Status
              {getStatusBadge(healthData.status)}
            </CardTitle>
            <CardDescription>
              Last updated: {lastUpdated?.toLocaleString() || 'Never'}
              {healthData.responseTime && ` • Response time: ${healthData.responseTime}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4" />
                <span>API: {healthData.checks.api}</span>
              </div>
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4" />
                <span>Database: {healthData.checks.database}</span>
              </div>
              <div className="flex items-center gap-2">
                <Memory className="h-4 w-4" />
                <span>Memory: {healthData.checks.memory}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Services Status */}
      {healthData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* API Service */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5" />
                API Service
                {getStatusBadge(healthData.services.api.status)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span>Uptime:</span>
                <span className="font-mono">{healthData.services.api.uptime}</span>
              </div>
              <div className="flex justify-between">
                <span>Version:</span>
                <span className="font-mono">{healthData.services.api.version}</span>
              </div>
              <div className="flex justify-between">
                <span>Platform:</span>
                <span className="font-mono">{healthData.system.platform}</span>
              </div>
              <div className="flex justify-between">
                <span>Node.js:</span>
                <span className="font-mono">{healthData.system.nodeVersion}</span>
              </div>
            </CardContent>
          </Card>

          {/* Database Service */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Database Service
                {getStatusBadge(healthData.services.database.status)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span>Connection:</span>
                <span className="font-mono">{healthData.services.database.url}</span>
              </div>
              {databaseData && (
                <>
                  <div className="flex justify-between">
                    <span>Response Time:</span>
                    <span className="font-mono">{databaseData.responseTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Check:</span>
                    <span className="font-mono text-xs">
                      {new Date(databaseData.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed Database Checks */}
      {databaseData && (
        <Card>
          <CardHeader>
            <CardTitle>Database Health Details</CardTitle>
            <CardDescription>
              Detailed status of database components and connectivity
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(databaseData.checks).map(([key, check]) => (
                <div key={key} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(check.status)}
                    <span className="font-medium capitalize">{key}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm">{check.message}</div>
                    {check.responseTime && (
                      <div className="text-xs text-muted-foreground">
                        {check.responseTime}ms
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Table Details */}
            {databaseData.checks.tables.details && (
              <div className="mt-4">
                <h4 className="font-medium mb-2">Table Accessibility:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {databaseData.checks.tables.details.map((detail, index) => (
                    <div key={index} className="text-sm font-mono p-2 bg-muted rounded">
                      {detail}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* System Resources */}
      {healthData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Memory className="h-5 w-5" />
              System Resources
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span>Memory Usage</span>
                  <span className="font-mono">
                    {healthData.system.memory.used}MB / {healthData.system.memory.total}MB 
                    ({healthData.system.memory.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={cn(
                      "h-2 rounded-full transition-all",
                      healthData.system.memory.percentage < 70 ? "bg-green-500" :
                      healthData.system.memory.percentage < 90 ? "bg-yellow-500" : "bg-red-500"
                    )}
                    style={{ width: `${healthData.system.memory.percentage}%` }}
                  />
                </div>
              </div>
              
              <div className="flex justify-between">
                <span>System Uptime:</span>
                <span className="font-mono">{Math.floor(healthData.system.uptime / 60)}m {healthData.system.uptime % 60}s</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
