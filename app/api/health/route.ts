// app/api/health/route.ts
import { NextRequest, NextResponse } from 'next/server';

interface SystemHealth {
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
}

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    // Get memory usage
    const memUsage = process.memoryUsage();
    const totalMemory = memUsage.heapTotal;
    const usedMemory = memUsage.heapUsed;
    const memoryPercentage = Math.round((usedMemory / totalMemory) * 100);

    // Check database health
    let databaseStatus: 'operational' | 'degraded' | 'down' = 'operational';
    try {
      const dbHealthResponse = await fetch(`${request.nextUrl.origin}/api/health/database`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!dbHealthResponse.ok) {
        databaseStatus = dbHealthResponse.status === 207 ? 'degraded' : 'down';
      }
    } catch (error) {
      console.error('Database health check failed:', error);
      databaseStatus = 'down';
    }

    // Determine overall system status
    let overallStatus: 'healthy' | 'unhealthy' | 'degraded' = 'healthy';
    if (databaseStatus === 'down') {
      overallStatus = 'unhealthy';
    } else if (databaseStatus === 'degraded' || memoryPercentage > 90) {
      overallStatus = 'degraded';
    }

    const healthData: SystemHealth = {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      services: {
        api: {
          status: 'operational',
          uptime: `${Math.floor(process.uptime())}s`,
          version: '1.0.0'
        },
        database: {
          status: databaseStatus,
          url: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'configured' : 'not configured'
        }
      },
      system: {
        memory: {
          used: Math.round(usedMemory / 1024 / 1024), // MB
          total: Math.round(totalMemory / 1024 / 1024), // MB
          percentage: memoryPercentage
        },
        uptime: Math.floor(process.uptime()),
        nodeVersion: process.version,
        platform: process.platform
      }
    };

    const responseTime = Date.now() - startTime;

    // Determine HTTP status code
    let statusCode = 200;
    if (overallStatus === 'unhealthy') {
      statusCode = 503;
    } else if (overallStatus === 'degraded') {
      statusCode = 207;
    }

    return NextResponse.json({
      ...healthData,
      responseTime: `${responseTime}ms`,
      checks: {
        api: '✅ Operational',
        database: databaseStatus === 'operational' ? '✅ Operational' : 
                  databaseStatus === 'degraded' ? '⚠️ Degraded' : '❌ Down',
        memory: memoryPercentage < 80 ? '✅ Normal' : 
                memoryPercentage < 90 ? '⚠️ High' : '❌ Critical'
      }
    }, { 
      status: statusCode,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Content-Type': 'application/json'
      }
    });

  } catch (error) {
    console.error('Health check error:', error);
    
    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Health check failed',
      message: error instanceof Error ? error.message : 'Unknown error',
      responseTime: `${Date.now() - startTime}ms`
    }, { 
      status: 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Content-Type': 'application/json'
      }
    });
  }
}

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return NextResponse.json({}, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
