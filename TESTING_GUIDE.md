# GetSavDown Tool Testing Guide

## Overview

This guide explains how to test all 76 tools in the GetSavDown catalog and populate the health monitoring database with real test results.

## Phase 2: Comprehensive Tool Testing

### Prerequisites

1. **Database Setup**: Ensure the health monitoring tables are deployed to your database
   - Tables: `ToolHealth` and `ToolHealthLog`
   - Already deployed to Neon "develop" branch

2. **Development Server**: The local dev server must be running
   ```bash
   npm run dev
   ```

3. **Dependencies**: Ensure all packages are installed
   ```bash
   npm install
   ```

### Running the Tests

Execute the comprehensive testing script:

```bash
npx tsx scripts/test-all-tools.ts
```

### What the Script Does

1. **Connects to Database**: Verifies connection to the Neon develop branch
2. **Checks Dev Server**: Ensures the API endpoint is responding
3. **Tests All Tools**: Systematically tests each of the 76 tools
4. **Records Results**: Saves test outcomes to the health monitoring database
5. **Generates Report**: Creates detailed JSON and console reports

### Test Coverage

The script tests tools across all categories:

- **Downloaders** (20 tools)
  - YouTube (5 tools): video, shorts, playlist, thumbnail, MP3
  - TikTok (4 tools): video, MP3, thumbnail, photo
  - Instagram (5 tools): reels, video, photo, story, profile picture
  - Facebook (2 tools): video, reels
  - X/Twitter (2 tools): video, GIF
  - Pinterest (2 tools): video, image

- **Image Tools** (10 tools)
  - Background remover, upscaler, enhancer, compressor, resizer
  - Format converters: JPG/PNG, WEBP, HEIC

- **Video Tools** (5 tools)
  - Converter, compressor, video-to-MP3, GIF maker, MP4-to-GIF

- **PDF Tools** (7 tools)
  - Merge, split, compress, PDF/Word conversion, JPG/PDF conversion

- **AI Tools** (8 tools)
  - Thumbnail generator, background remover, image enhancer
  - Content generators: title, description, hashtag, caption, image

- **SEO Tools** (5 tools)
  - Meta title/description, YouTube tags, keyword, schema generators

- **Utility Tools** (4 tools)
  - QR code generator/scanner, color picker, gradient generator

### Test URLs

The script uses real, publicly available content for testing:

- **YouTube**: "Me at the zoo" (first YouTube video ever)
- **TikTok**: Official @tiktok account videos
- **Instagram**: Public reels and profiles
- **Facebook**: Public videos and reels
- **X (Twitter)**: Twitter official account posts
- **Pinterest**: Public pins

### Understanding the Results

#### Console Output

The script provides real-time feedback:

```
[1] Testing: YouTube Video Downloader
    Slug: youtube-video-downloader
    URL: https://www.youtube.com/watch?v=jNQXAC9IVRw
    ✅ Success (1234ms) - 15 formats found
```

#### Summary Report

After all tests complete, you'll see:

```
📊 OVERALL STATISTICS:
   Total Tools in Catalog: 76
   Tools Tested: 20
   ✅ Successful: 15
   ❌ Failed: 5
   ⏭️  Skipped: 56
   🚫 Unavailable by Policy: 50

   📈 Success Rate: 75.0%
   ⏱️  Average Response Time: 1234ms
```

#### Categorized Results

Results are grouped by tool category:

```
📂 RESULTS BY CATEGORY:

Downloaders:
   Total: 20 | Tested: 15 | ✅ 12 | ❌ 3 | Success: 80.0%

Image:
   Total: 10 | Tested: 0 | ✅ 0 | ❌ 0 | Success: N/A
```

#### Failed Tools Report

The script identifies tools that need fixing:

```
❌ FAILED TOOLS (Need Fixing in Phase 3):

1. TikTok Video Downloader (tiktok-video-downloader)
   Category: Downloaders
   Error: Unable to extract video information
   Error Code: EXTRACTION_FAILED
   Response Time: 2345ms
```

### JSON Report

Detailed results are saved to `test-results.json`:

```json
{
  "timestamp": "2025-01-10T12:00:00.000Z",
  "summary": {
    "totalTools": 76,
    "testedTools": 20,
    "successfulTools": 15,
    "failedTools": 5,
    "successRate": "75.0"
  },
  "byCategory": {
    "Downloaders": {
      "total": 20,
      "tested": 15,
      "successful": 12,
      "failed": 3
    }
  },
  "results": [...]
}
```

### Health Database Records

All test results are automatically recorded in the database:

#### ToolHealth Table
- Aggregated metrics per tool
- Success/failure counts
- Average response times
- Health status (healthy/unhealthy)
- Last success/failure timestamps
- Most recent error messages

#### ToolHealthLog Table
- Individual test execution records
- Timestamps for each test
- Success/failure outcomes
- Response times
- Error details and codes

### Viewing Results in Admin Dashboard

After running tests, view the results at:

```
http://localhost:3000/admin/health
```

Or on the deployed develop environment:

```
https://dev.getsavdown.com/admin/health
```

The dashboard shows:
- Overall health status across all tools
- Success rates by category
- Individual tool performance
- Recent failures and error patterns
- Response time trends

## Interpreting Results

### Tool Status Categories

1. **✅ Successful**: Tool is working correctly
   - Formats were returned successfully
   - Response time was reasonable
   - Ready for production use

2. **❌ Failed**: Tool has issues that need fixing
   - Error occurred during processing
   - No formats returned
   - Requires investigation in Phase 3

3. **⏭️ Skipped - No Test URL**: Tool has no test configured
   - Functional tools (image/PDF/utility)
   - Don't require external URL testing
   - May need separate testing approach

4. **🚫 Unavailable by Policy**: Tool is intentionally disabled
   - Feature not yet implemented
   - Third-party API unavailable
   - Policy restriction in place

### Success Rate Thresholds

- **90-100%**: Excellent - Production ready
- **70-89%**: Good - Minor issues to address
- **50-69%**: Fair - Significant issues need fixing
- **Below 50%**: Poor - Major work required

### Response Time Guidelines

- **< 1000ms**: Excellent
- **1000-3000ms**: Good
- **3000-5000ms**: Acceptable
- **> 5000ms**: Slow - needs optimization

## Phase 3: Fixing Failed Tools

After testing identifies failed tools, Phase 3 involves:

1. **Analyze Errors**: Review error codes and messages
2. **Prioritize Fixes**: Start with high-impact tools
3. **Implement Fixes**: Update tool implementations
4. **Re-test**: Run tests again to verify fixes
5. **Monitor**: Continue tracking with health dashboard

### Common Error Types

- `EXTRACTION_FAILED`: yt-dlp/gallery-dl couldn't extract content
- `INVALID_URL`: URL pattern validation failed
- `NETWORK_ERROR`: Network connection issue
- `PROVIDER_RATE_LIMITED`: Hit platform rate limits
- `UNSUPPORTED_PLATFORM`: Platform not yet supported

## Troubleshooting

### "Development server not responding"

Solution:
```bash
npm run dev
```

### "Failed to connect to database"

Check your `.env` file has the correct DATABASE_URL:
```env
DATABASE_URL="postgresql://..."
```

### "fetch failed" or network errors

- Check your internet connection
- Verify test URLs are accessible
- Some platforms may block automated requests

### Rate Limiting

If you hit rate limits:
- Add delays between tests (already implemented: 500ms)
- Use VPN if IP is blocked
- Wait before re-running tests

## Best Practices

1. **Run on develop branch**: Never test on production database
2. **Review results**: Don't just rely on success rate
3. **Monitor trends**: Track health over time
4. **Update test URLs**: Replace broken URLs as needed
5. **Document findings**: Note any unexpected behaviors

## Next Steps

After completing Phase 2 testing:

1. Review the generated report
2. Identify priority tools for Phase 3
3. Access admin dashboard to monitor health
4. Begin fixing failed tools
5. Re-run tests to verify improvements

## Support

For issues or questions:
- Check the health dashboard for detailed metrics
- Review `test-results.json` for raw data
- Consult error logs in database
- Review tool implementation code

---

**Last Updated**: 2025-01-10
**Script Location**: `scripts/test-all-tools.ts`
**Database**: Neon develop branch
**Dashboard**: `/admin/health`
