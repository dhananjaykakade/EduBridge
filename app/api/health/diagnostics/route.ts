// app/api/health/diagnostics/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

interface DiagnosticResult {
  timestamp: string;
  environment: {
    nodeVersion: string;
    platform: string;
    architecture: string;
    uptime: number;
    memory: NodeJS.MemoryUsage;
    env: {
      hasSupabaseUrl: boolean;
      supabaseUrlFormat: string;
      hasServiceKey: boolean;
      serviceKeyFormat: string;
      nodeEnv: string;
    };
  };
  network: {
    dnsResolution: {
      status: 'pass' | 'fail';
      message: string;
      resolvedIps?: string[];
    };
    connectivity: {
      status: 'pass' | 'fail';
      message: string;
      responseTime?: number;
    };
  };
  supabase: {
    clientCreation: {
      status: 'pass' | 'fail';
      message: string;
    };
    basicQuery: {
      status: 'pass' | 'fail';
      message: string;
      responseTime?: number;
      errorDetails?: any;
    };
  };
}

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  const diagnostics: DiagnosticResult = {
    timestamp: new Date().toISOString(),
    environment: {
      nodeVersion: process.version,
      platform: process.platform,
      architecture: process.arch,
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      env: {
        hasSupabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
        supabaseUrlFormat: process.env.NEXT_PUBLIC_SUPABASE_URL ? 
          `${process.env.NEXT_PUBLIC_SUPABASE_URL.substring(0, 20)}...` : 'Not set',
        hasServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
        serviceKeyFormat: process.env.SUPABASE_SERVICE_ROLE_KEY ? 
          `${process.env.SUPABASE_SERVICE_ROLE_KEY.substring(0, 10)}...` : 'Not set',
        nodeEnv: process.env.NODE_ENV || 'unknown'
      }
    },
    network: {
      dnsResolution: {
        status: 'pass',
        message: 'DNS resolution test'
      },
      connectivity: {
        status: 'pass',
        message: 'Network connectivity test'
      }
    },
    supabase: {
      clientCreation: {
        status: 'pass',
        message: 'Supabase client creation test'
      },
      basicQuery: {
        status: 'pass',
        message: 'Basic database query test'
      }
    }
  };

  try {
    // Test 1: DNS Resolution
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      try {
        const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
        const hostname = url.hostname;
        
        // Simple DNS test using Node.js built-in
        const dns = require('dns').promises;
        const addresses = await dns.resolve4(hostname);
        
        diagnostics.network.dnsResolution.status = 'pass';
        diagnostics.network.dnsResolution.message = `DNS resolved successfully for ${hostname}`;
        diagnostics.network.dnsResolution.resolvedIps = addresses;
      } catch (error) {
        diagnostics.network.dnsResolution.status = 'fail';
        diagnostics.network.dnsResolution.message = `DNS resolution failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
      }
    } else {
      diagnostics.network.dnsResolution.status = 'fail';
      diagnostics.network.dnsResolution.message = 'Supabase URL not configured';
    }

    // Test 2: Basic HTTP connectivity
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      try {
        const connectStart = Date.now();
        const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/`, {
          method: 'HEAD',
          headers: {
            'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY || ''
          }
        });
        
        const responseTime = Date.now() - connectStart;
        diagnostics.network.connectivity.responseTime = responseTime;
        
        if (response.ok || response.status === 401) {
          // 401 is expected without proper auth, but means connectivity works
          diagnostics.network.connectivity.status = 'pass';
          diagnostics.network.connectivity.message = `HTTP connectivity successful (${responseTime}ms, status: ${response.status})`;
        } else {
          diagnostics.network.connectivity.status = 'fail';
          diagnostics.network.connectivity.message = `HTTP request failed with status: ${response.status}`;
        }
      } catch (error) {
        diagnostics.network.connectivity.status = 'fail';
        diagnostics.network.connectivity.message = `HTTP connectivity failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
      }
    }

    // Test 3: Supabase Client Creation
    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        {
          auth: {
            autoRefreshToken: false,
            persistSession: false
          }
        }
      );
      
      diagnostics.supabase.clientCreation.status = 'pass';
      diagnostics.supabase.clientCreation.message = 'Supabase client created successfully';
      
      // Test 4: Basic Query
      try {
        const queryStart = Date.now();
        const { data, error } = await supabase
          .from('users')
          .select('id')
          .limit(1);
        
        const queryTime = Date.now() - queryStart;
        diagnostics.supabase.basicQuery.responseTime = queryTime;
        
        if (error) {
          diagnostics.supabase.basicQuery.status = 'fail';
          diagnostics.supabase.basicQuery.message = `Query failed: ${error.message}`;
          diagnostics.supabase.basicQuery.errorDetails = {
            message: error.message,
            details: error.details,
            hint: error.hint,
            code: error.code
          };
        } else {
          diagnostics.supabase.basicQuery.status = 'pass';
          diagnostics.supabase.basicQuery.message = `Query successful (${queryTime}ms)`;
        }
      } catch (queryError) {
        diagnostics.supabase.basicQuery.status = 'fail';
        diagnostics.supabase.basicQuery.message = `Query exception: ${queryError instanceof Error ? queryError.message : 'Unknown error'}`;
        diagnostics.supabase.basicQuery.errorDetails = {
          name: queryError instanceof Error ? queryError.name : 'Unknown',
          message: queryError instanceof Error ? queryError.message : 'Unknown error',
          stack: queryError instanceof Error ? queryError.stack : undefined
        };
      }
      
    } catch (clientError) {
      diagnostics.supabase.clientCreation.status = 'fail';
      diagnostics.supabase.clientCreation.message = `Client creation failed: ${clientError instanceof Error ? clientError.message : 'Unknown error'}`;
    }

  } catch (error) {
    console.error('Diagnostics error:', error);
  }

  const totalTime = Date.now() - startTime;

  return NextResponse.json({
    ...diagnostics,
    totalDiagnosticTime: `${totalTime}ms`,
    summary: {
      overallStatus: Object.values(diagnostics.network).every(check => check.status === 'pass') &&
                    Object.values(diagnostics.supabase).every(check => check.status === 'pass') 
                    ? 'healthy' : 'issues_detected',
      criticalIssues: [
        ...(diagnostics.network.dnsResolution.status === 'fail' ? ['DNS Resolution Failed'] : []),
        ...(diagnostics.network.connectivity.status === 'fail' ? ['Network Connectivity Failed'] : []),
        ...(diagnostics.supabase.clientCreation.status === 'fail' ? ['Supabase Client Creation Failed'] : []),
        ...(diagnostics.supabase.basicQuery.status === 'fail' ? ['Database Query Failed'] : [])
      ]
    }
  }, {
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Content-Type': 'application/json'
    }
  });
}
