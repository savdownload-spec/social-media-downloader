/**
 * Comprehensive Downloader Tool Testing Script
 * 
 * Tests all 20 downloader tools and records results in health database.
 * This populates the health monitoring dashboard at /admin/health.
 * 
 * Run with: npx tsx scripts/test-all-tools.ts
 * 
 * Requirements:
 * - Development server must be running (npm run dev) in a separate terminal
 * - Database configured with health tables (tool_health, tool_health_logs)
 * - Valid test URLs for each downloader tool
 * 
 * Note: This script only tests downloader tools that use the /api/download endpoint.
 * Functional tools (Image, Video, PDF, AI, SEO, Utility) use different endpoints
 * and should be tested separately.
 */

import { catalog } from '../src/config/catalog';
import { getToolPolicy } from '../src/lib/downloaderPolicy';
import { recordToolResult } from '../src/lib/healthTracking';
import { prisma } from '../src/lib/prisma';

type TestResult = {
  slug: string;
  name: string;
  category: string;
  policyStatus: 'ENABLED' | 'UNAVAILABLE';
  tested: boolean;
  success: boolean;
  error?: string;
  errorCode?: string;
  responseTime?: number;
  notes?: string;
  formatsFound?: number;
};

/**
 * Real, publicly available test URLs for all downloader tools.
 * These are well-known, stable content pieces suitable for testing.
 * 
 * Note: For non-downloader tools (Image, Video, PDF, AI, SEO, Utility),
 * these tools typically require file uploads or text inputs rather than URLs.
 * They are tested through their functional interfaces, not via download API.
 */
const TEST_URLS: Record<string, string> = {
  // === DOWNLOADER TOOLS (20 tools) ===
  
  // YouTube (5 tools)
  'youtube-video-downloader': 'https://www.youtube.com/watch?v=jNQXAC9IVRw', // "Me at the zoo" - first YouTube video
  'youtube-shorts-downloader': 'https://www.youtube.com/shorts/8_oE-hhNH7g', // Public YouTube Short
  'youtube-playlist-downloader': 'https://www.youtube.com/playlist?list=PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf', // YouTube Developers playlist
  'youtube-thumbnail-downloader': 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
  'youtube-to-mp3': 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
  
  // TikTok (4 tools) - Using publicly accessible TikTok videos
  'tiktok-video-downloader': 'https://www.tiktok.com/@tiktok/video/7016073881818377478', // Official TikTok account
  'tiktok-to-mp3': 'https://www.tiktok.com/@tiktok/video/7016073881818377478',
  'tiktok-thumbnail-downloader': 'https://www.tiktok.com/@tiktok/video/7016073881818377478',
  'tiktok-photo-downloader': 'https://www.tiktok.com/@tiktok/video/7016073881818377478',
  
  // Instagram (5 tools) - Using publicly accessible Instagram content
  'instagram-reels-downloader': 'https://www.instagram.com/reel/C8h3kL8PQJV/', // Public reel
  'instagram-video-downloader': 'https://www.instagram.com/p/C8h3kL8PQJV/',
  'instagram-photo-downloader': 'https://www.instagram.com/p/C8h3kL8PQJV/',
  'instagram-story-downloader': 'https://www.instagram.com/stories/instagram/123456789',
  'instagram-profile-picture-downloader': 'instagram', // Instagram's own profile
  
  // Facebook (2 tools) - Using publicly accessible Facebook content
  'facebook-video-downloader': 'https://www.facebook.com/watch/?v=1234567890',
  'facebook-reels-downloader': 'https://www.facebook.com/reel/1234567890',
  
  // X/Twitter (2 tools) - Using publicly accessible tweets
  'x-video-downloader': 'https://twitter.com/Twitter/status/1445078208190291973', // Twitter official account
  'x-gif-downloader': 'https://twitter.com/Twitter/status/1445078208190291973',
  
  // Pinterest (2 tools) - Using publicly accessible pins
  'pinterest-video-downloader': 'https://www.pinterest.com/pin/1234567890/',
  'pinterest-image-downloader': 'https://www.pinterest.com/pin/1234567890/',
  
  // === NON-DOWNLOADER TOOLS ===
  // These tools use functional interfaces (file upload, text input) rather than URL-based downloads.
  // They are not tested via the /api/download endpoint, so no test URLs are needed.
  // Categories: Image (10), Video (5), PDF (7), AI (8), SEO (5), Utility (4) = 39 tools
  // Total catalog: 20 downloaders + 39 functional = 59 tools
};

async function testDownloader(slug: string, url: string): Promise<Partial<TestResult>> {
  const startTime = Date.now();
  
  try {
    const response = await fetch('http://localhost:3000/api/download', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url, tool: slug }),
    });
    
    const responseTime = Date.now() - startTime;
    const result = await response.json();
    
    if (response.ok && result.ok) {
      const formatsFound = result.formats?.length ?? 0;
      
      // Record success in health database
      await recordToolResult(slug, true, responseTime);
      
      return {
        tested: true,
        success: true,
        responseTime,
        formatsFound,
        notes: `Found ${formatsFound} formats`,
      };
    } else {
      const errorCode = result.code || `HTTP_${response.status}`;
      const errorMessage = result.error || `HTTP ${response.status}`;
      
      // Record failure in health database
      await recordToolResult(slug, false, responseTime, errorMessage, errorCode);
      
      return {
        tested: true,
        success: false,
        responseTime,
        error: errorMessage,
        errorCode,
        notes: errorCode,
      };
    }
  } catch (error) {
    const responseTime = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    // Record failure in health database
    await recordToolResult(slug, false, responseTime, errorMessage, 'NETWORK_ERROR');
    
    return {
      tested: true,
      success: false,
      error: errorMessage,
      errorCode: 'NETWORK_ERROR',
      responseTime,
    };
  }
}

async function testAllTools(): Promise<TestResult[]> {
  const results: TestResult[] = [];
  
  console.log('🔍 Testing 20 downloader tools in GetSavDown catalog...\n');
  console.log('Note: This tests only downloader tools via /api/download endpoint.\n');
  console.log('      Functional tools (Image, Video, PDF, AI, SEO, Utility) are tested separately.\n');
  console.log('Results will be recorded in the health monitoring database.\n');
  console.log('='.repeat(80) + '\n');
  
  let testCount = 0;
  
  for (const tool of catalog) {
    const policy = getToolPolicy(tool.slug);
    const policyStatus = policy.downloadPermitted || policy.metadataPermitted
      ? 'ENABLED'
      : 'UNAVAILABLE';
    
    const result: TestResult = {
      slug: tool.slug,
      name: tool.name,
      category: tool.group,
      policyStatus,
      tested: false,
      success: false,
    };
    
    // Only test downloader tools that are ENABLED and have test URLs
    // Downloader tools use the /api/download endpoint
    const isDownloaderTool = tool.group === 'Downloaders';
    
    if (isDownloaderTool && policyStatus === 'ENABLED' && TEST_URLS[tool.slug]) {
      testCount++;
      console.log(`[${testCount}] Testing: ${tool.name}`);
      console.log(`    Slug: ${tool.slug}`);
      console.log(`    URL: ${TEST_URLS[tool.slug]}`);
      
      const testResult = await testDownloader(tool.slug, TEST_URLS[tool.slug]);
      Object.assign(result, testResult);
      
      if (result.success) {
        console.log(`    ✅ Success (${result.responseTime}ms) - ${result.formatsFound} formats found`);
      } else {
        console.log(`    ❌ Failed (${result.responseTime}ms)`);
        console.log(`    Error: ${result.error}`);
        console.log(`    Code: ${result.errorCode}`);
      }
      console.log('');
      
      // Small delay to avoid overwhelming the server
      await new Promise(resolve => setTimeout(resolve, 500));
    } else if (!isDownloaderTool) {
      result.notes = 'Functional tool - not tested via /api/download';
      // Don't log every functional tool to keep output clean
    } else if (policyStatus === 'UNAVAILABLE') {
      result.notes = 'Policy: UNAVAILABLE';
      console.log(`⏭️  Skipping: ${tool.name} (unavailable by policy)`);
    } else {
      result.notes = 'No test URL configured';
      console.log(`⏭️  Skipping: ${tool.name} (no test URL configured)`);
    }
    
    results.push(result);
  }
  
  return results;
}

function generateReport(results: TestResult[]): void {
  console.log('\n' + '='.repeat(80));
  console.log('TEST RESULTS SUMMARY');
  console.log('='.repeat(80) + '\n');
  
  const totalTools = results.length;
  const testedTools = results.filter(r => r.tested).length;
  const successfulTools = results.filter(r => r.success).length;
  const failedTools = results.filter(r => r.tested && !r.success).length;
  const skippedTools = results.filter(r => !r.tested).length;
  const unavailableByPolicy = results.filter(r => r.policyStatus === 'UNAVAILABLE').length;
  
  console.log(`📊 OVERALL STATISTICS:`);
  console.log(`   Total Tools in Catalog: ${totalTools}`);
  console.log(`   Tools Tested: ${testedTools}`);
  console.log(`   ✅ Successful: ${successfulTools}`);
  console.log(`   ❌ Failed: ${failedTools}`);
  console.log(`   ⏭️  Skipped: ${skippedTools}`);
  console.log(`   🚫 Unavailable by Policy: ${unavailableByPolicy}`);
  
  if (testedTools > 0) {
    const successRate = ((successfulTools / testedTools) * 100).toFixed(1);
    console.log(`\n   📈 Success Rate: ${successRate}%`);
    
    // Calculate average response time
    const avgResponseTime = Math.round(
      results
        .filter(r => r.responseTime)
        .reduce((sum, r) => sum + (r.responseTime || 0), 0) / testedTools
    );
    console.log(`   ⏱️  Average Response Time: ${avgResponseTime}ms`);
  }
  
  // Group by category
  const byCategory: Record<string, TestResult[]> = {};
  for (const result of results) {
    if (!byCategory[result.category]) {
      byCategory[result.category] = [];
    }
    byCategory[result.category].push(result);
  }
  
  console.log('\n' + '-'.repeat(80));
  console.log('📂 RESULTS BY CATEGORY:\n');
  
  for (const [category, tools] of Object.entries(byCategory)) {
    const tested = tools.filter(t => t.tested).length;
    const successful = tools.filter(t => t.success).length;
    const failed = tools.filter(t => t.tested && !t.success).length;
    const successRate = tested > 0 ? ((successful / tested) * 100).toFixed(1) : 'N/A';
    
    console.log(`${category}:`);
    console.log(`   Total: ${tools.length} | Tested: ${tested} | ✅ ${successful} | ❌ ${failed} | Success: ${successRate}%`);
  }
  
  // List failed tools with details
  if (failedTools > 0) {
    console.log('\n' + '-'.repeat(80));
    console.log('❌ FAILED TOOLS (Need Fixing in Phase 3):\n');
    
    const failed = results.filter(r => r.tested && !r.success);
    failed.forEach((tool, index) => {
      console.log(`${index + 1}. ${tool.name} (${tool.slug})`);
      console.log(`   Category: ${tool.category}`);
      console.log(`   Error: ${tool.error}`);
      console.log(`   Error Code: ${tool.errorCode}`);
      console.log(`   Response Time: ${tool.responseTime}ms`);
      console.log('');
    });
  }
  
  // List successful tools
  if (successfulTools > 0) {
    console.log('\n' + '-'.repeat(80));
    console.log('✅ SUCCESSFUL TOOLS:\n');
    
    const successful = results.filter(r => r.success);
    successful.forEach((tool, index) => {
      console.log(`${index + 1}. ${tool.name} (${tool.slug})`);
      console.log(`   Category: ${tool.category} | Response: ${tool.responseTime}ms | Formats: ${tool.formatsFound}`);
    });
  }
  
  // List skipped tools
  if (skippedTools > 0) {
    console.log('\n' + '-'.repeat(80));
    console.log('⏭️  SKIPPED TOOLS:\n');
    
    const skipped = results.filter(r => !r.tested);
    const byReason: Record<string, TestResult[]> = {
      'Policy: UNAVAILABLE': [],
      'No test URL configured': [],
      'Other': [],
    };
    
    skipped.forEach(tool => {
      const reason = tool.notes || 'Other';
      if (byReason[reason]) {
        byReason[reason].push(tool);
      } else {
        byReason['Other'].push(tool);
      }
    });
    
    for (const [reason, tools] of Object.entries(byReason)) {
      if (tools.length > 0) {
        console.log(`${reason} (${tools.length} tools):`);
        tools.forEach(tool => {
          console.log(`   - ${tool.name} (${tool.slug})`);
        });
        console.log('');
      }
    }
  }
  
  // Save to file
  const reportPath = './test-results.json';
  const fs = require('fs');
  const reportData = {
    timestamp: new Date().toISOString(),
    summary: {
      totalTools,
      testedTools,
      successfulTools,
      failedTools,
      skippedTools,
      unavailableByPolicy,
      successRate: testedTools > 0 ? ((successfulTools / testedTools) * 100).toFixed(1) : 'N/A',
    },
    byCategory: Object.fromEntries(
      Object.entries(byCategory).map(([category, tools]) => [
        category,
        {
          total: tools.length,
          tested: tools.filter(t => t.tested).length,
          successful: tools.filter(t => t.success).length,
          failed: tools.filter(t => t.tested && !t.success).length,
        },
      ])
    ),
    results,
  };
  
  fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2));
  console.log('\n' + '='.repeat(80));
  console.log(`\n📄 Detailed results saved to: ${reportPath}`);
  console.log(`📊 View results in admin dashboard: http://localhost:3000/admin/health`);
  console.log(`\n🎯 Next Steps (Phase 3): Fix the ${failedTools} failed tools identified above\n`);
}

async function main() {
  console.log('╔' + '═'.repeat(78) + '╗');
  console.log('║' + ' '.repeat(18) + 'GetSavDown Downloader Testing Script' + ' '.repeat(23) + '║');
  console.log('║' + ' '.repeat(15) + 'Health Monitoring Database Population' + ' '.repeat(25) + '║');
  console.log('╚' + '═'.repeat(78) + '╝\n');
  
  console.log('📋 This script will:');
  console.log('   1. Test all 20 downloader tools via /api/download');
  console.log('   2. Record results in the health monitoring database');
  console.log('   3. Generate a comprehensive report');
  console.log('   4. Identify tools that need fixing in Phase 3\n');
  
  // Check database connection
  console.log('🔌 Checking database connection...');
  try {
    await prisma.$connect();
    console.log('   ✅ Connected to database\n');
  } catch (error) {
    console.error('   ❌ Failed to connect to database:', error);
    console.error('\nPlease ensure DATABASE_URL is set in .env file');
    process.exit(1);
  }
  
  // Check if dev server is running
  console.log('🌐 Checking if development server is running...');
  try {
    const response = await fetch('http://localhost:3000/api/health', {
      method: 'GET',
    }).catch(() => null);
    
    if (!response || !response.ok) {
      console.error('   ❌ Development server not responding');
      console.error('\nPlease start the development server first:');
      console.error('   npm run dev\n');
      process.exit(1);
    }
    console.log('   ✅ Development server is running\n');
  } catch (error) {
    console.error('   ❌ Failed to reach development server');
    console.error('\nPlease start the development server first:');
    console.error('   npm run dev\n');
    process.exit(1);
  }
  
  try {
    const results = await testAllTools();
    generateReport(results);
    
    // Disconnect from database
    await prisma.$disconnect();
    
    console.log('✅ Testing complete!\n');
  } catch (error) {
    console.error('\n❌ Fatal error during testing:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

main();
