// app/api/health/database/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

interface HealthCheckResult {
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
  overall: {
    uptime: string;
    version: string;
  };
}

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  const healthCheck: HealthCheckResult = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    checks: {
      environment: {
        status: 'pass',
        message: 'Environment variables configured'
      },
      connection: {
        status: 'pass',
        message: 'Database connection successful'
      },
      tables: {
        status: 'pass',
        message: 'All required tables accessible'
      },
      auth: {
        status: 'pass',
        message: 'Authentication service operational'
      }
    },
    overall: {
      uptime: process.uptime().toString(),
      version: '1.0.0'
    }
  };

  try {
    // Check 1: Environment Variables
    if (!supabaseUrl || !supabaseServiceKey) {
      healthCheck.checks.environment.status = 'fail';
      healthCheck.checks.environment.message = 'Missing required environment variables';
      healthCheck.status = 'unhealthy';
    }

    if (healthCheck.checks.environment.status === 'pass') {
      const supabase = createClient(supabaseUrl!, supabaseServiceKey!, {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      });

      // Check 2: Database Connection
      const connectionStart = Date.now();
      try {
        // Use a simpler query that doesn't require complex permissions
        const { data, error } = await supabase
          .from('users')
          .select('id')
          .limit(1);

        const responseTime = Date.now() - connectionStart;
        healthCheck.checks.connection.responseTime = responseTime;

        if (error) {
          console.error('Database connection error details:', {
            message: error.message,
            details: error.details,
            hint: error.hint,
            code: error.code
          });
          
          healthCheck.checks.connection.status = 'fail';
          healthCheck.checks.connection.message = `Connection failed: ${error.message}`;
          
          // Check if it's a network/fetch error
          if (error.message?.includes('fetch failed') || error.message?.includes('network')) {
            healthCheck.checks.connection.message += ' (Network connectivity issue)';
          }
          
          healthCheck.status = 'unhealthy';
        } else {
          healthCheck.checks.connection.message = `Connection successful (${responseTime}ms)`;
        }
      } catch (error) {
        const responseTime = Date.now() - connectionStart;
        healthCheck.checks.connection.responseTime = responseTime;
        healthCheck.checks.connection.status = 'fail';
        
        console.error('Database connection exception:', error);
        
        let errorMessage = 'Connection error: ';
        if (error instanceof TypeError && error.message.includes('fetch failed')) {
          errorMessage += 'Network fetch failed - check internet connection and Supabase URL';
        } else if (error instanceof Error) {
          errorMessage += error.message;
        } else {
          errorMessage += 'Unknown error';
        }
        
        healthCheck.checks.connection.message = errorMessage;
        healthCheck.status = 'unhealthy';
      }

      // Check 3: Required Tables
      if (healthCheck.checks.connection.status === 'pass') {
        const requiredTables = ['users', 'messages', 'notes', 'user_profiles'];
        const tableChecks: string[] = [];

        for (const table of requiredTables) {
          try {
            const { error } = await supabase
              .from(table)
              .select('*')
              .limit(1);

            if (error) {
              tableChecks.push(`${table}: ❌ ${error.message}`);
              healthCheck.checks.tables.status = 'fail';
            } else {
              tableChecks.push(`${table}: ✅ Accessible`);
            }
          } catch (error) {
            tableChecks.push(`${table}: ❌ Error checking table`);
            healthCheck.checks.tables.status = 'fail';
          }
        }

        healthCheck.checks.tables.details = tableChecks;

        if (healthCheck.checks.tables.status === 'fail') {
          healthCheck.checks.tables.message = 'Some required tables are not accessible';
          healthCheck.status = 'degraded';
        }
      }

      // Check 4: Authentication Service
      try {
        // Test auth service by attempting to get user info (should fail gracefully)
        const { data, error } = await supabase.auth.getUser();
        
        // Expected errors that indicate the auth service is working
        const expectedErrors = [
          'Invalid JWT',
          'Auth session missing!',
          'No session found',
          'JWT expired'
        ];
        
        if (error && expectedErrors.some(expectedError => error.message.includes(expectedError))) {
          healthCheck.checks.auth.message = 'Authentication service operational (no session expected)';
        } else if (error) {
          console.error('Auth service error details:', {
            message: error.message,
            status: error.status
          });
          
          healthCheck.checks.auth.status = 'fail';
          healthCheck.checks.auth.message = `Auth service error: ${error.message}`;
          if (healthCheck.status === 'healthy') {
            healthCheck.status = 'degraded';
          }
        } else {
          // Unexpected success - might indicate a configuration issue
          healthCheck.checks.auth.message = 'Authentication service operational (unexpected session found)';
          if (healthCheck.status === 'healthy') {
            healthCheck.status = 'degraded';
          }
        }
      } catch (error) {
        console.error('Auth service exception:', error);
        healthCheck.checks.auth.status = 'fail';
        healthCheck.checks.auth.message = `Auth service unreachable: ${error instanceof Error ? error.message : 'Unknown error'}`;
        if (healthCheck.status === 'healthy') {
          healthCheck.status = 'degraded';
        }
      }
    }

  } catch (error) {
    console.error('Health check error:', error);
    healthCheck.status = 'unhealthy';
    healthCheck.checks.connection.status = 'fail';
    healthCheck.checks.connection.message = `Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`;
  }

  // Determine HTTP status code based on health
  let statusCode = 200;
  if (healthCheck.status === 'unhealthy') {
    statusCode = 503; // Service Unavailable
  } else if (healthCheck.status === 'degraded') {
    statusCode = 207; // Multi-Status (partial success)
  }

  const totalTime = Date.now() - startTime;
  
  return NextResponse.json({
    ...healthCheck,
    responseTime: `${totalTime}ms`
  }, { 
    status: statusCode,
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Content-Type': 'application/json'
    }
  });
}

// Optional: Handle POST for more detailed diagnostics
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { includeDetails = false } = body;

    if (!includeDetails) {
      return GET(request);
    }

    // Extended diagnostics
    const diagnostics = {
      environment: {
        nodeVersion: process.version,
        platform: process.platform,
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        env: {
          hasSupabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
          hasServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
          nodeEnv: process.env.NODE_ENV
        }
      },
      timestamp: new Date().toISOString()
    };

    const healthResult = await GET(request);
    const healthData = await healthResult.json();

    return NextResponse.json({
      ...healthData,
      diagnostics
    }, { 
      status: healthResult.status,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Content-Type': 'application/json'
      }
    });

  } catch (error) {
    return NextResponse.json({
      error: 'Failed to process diagnostic request',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 400 });
  }
}
