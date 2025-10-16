#!/usr/bin/env node

// Simple health check script for EduBridge
// Usage: node scripts/health-check.js [--detailed]

const https = require('https');
const http = require('http');

const BASE_URL = process.env.HEALTH_CHECK_URL || 'http://localhost:3000';
const DETAILED = process.argv.includes('--detailed');

async function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    
    client.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(data)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: { error: 'Invalid JSON response' }
          });
        }
      });
    }).on('error', reject);
  });
}

async function checkHealth() {
  console.log('🔍 EduBridge Health Check');
  console.log('========================');
  
  try {
    // General health check
    console.log('Checking overall system health...');
    const health = await makeRequest(`${BASE_URL}/api/health`);
    
    console.log(`Status: ${health.status === 200 ? '✅ Healthy' : health.status === 207 ? '⚠️ Degraded' : '❌ Unhealthy'}`);
    
    if (health.data.responseTime) {
      console.log(`Response Time: ${health.data.responseTime}`);
    }
    
    // Database health check
    console.log('\nChecking database health...');
    const dbHealth = await makeRequest(`${BASE_URL}/api/health/database`);
    
    console.log(`Database Status: ${dbHealth.status === 200 ? '✅ Healthy' : dbHealth.status === 207 ? '⚠️ Degraded' : '❌ Unhealthy'}`);
    
    if (DETAILED && dbHealth.data.checks) {
      console.log('\nDetailed Database Checks:');
      Object.entries(dbHealth.data.checks).forEach(([key, check]) => {
        console.log(`  ${key}: ${check.status === 'pass' ? '✅' : '❌'} ${check.message}`);
      });
    }
    
    // Exit with appropriate code
    const overallHealthy = health.status === 200 && dbHealth.status === 200;
    process.exit(overallHealthy ? 0 : 1);
    
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    process.exit(1);
  }
}

checkHealth();
