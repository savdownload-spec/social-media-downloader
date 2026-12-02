# Downloader Tool Testing Instructions

This guide walks you through testing all 20 downloader tools and populating the health monitoring database.

## Overview

The test script (`scripts/test-all-tools.ts`) will:
- Test all 20 downloader tools via the `/api/download` endpoint
- Record success/failure results in the health database (`tool_health` and `tool_health_logs` tables)
- Generate a comprehensive report identifying which tools work vs. which are broken
- Save detailed results to `test-results.json`

## Prerequisites

1. ✅ Database configured (Neon "develop" branch)
2. ✅ Health monitoring system deployed
3. ✅ All environment variables set in `.env.local`

## Step-by-Step Instructions

### Step 1: Start the Development Server

Open a **first terminal** and run:

```powershell
cd d:\Vid\social-media-downloader
npm run dev
```

Wait for the server to start. You should see:
```
✓ Ready in Xms
○ Local:   http://localhost:3000
```

**Keep this terminal running** throughout the testing process.

---

### Step 2: Run the Test Script

Open a **second terminal** and run:

```powershell
cd d:\Vid\social-media-downloader
npx tsx scripts/test-all-tools.ts
```

The script will:
1. Check database connection
2. Verify dev server is running
3. Test each of the 20 downloader tools
4. Record results in the health database
5. Generate a detailed report
6. Save results to `test-results.json`

**Expected output:**
```
╔══════════════════════════════════════════════════════════════════════════════╗
║                  GetSavDown Downloader Testing Script                        ║
║               Health Monitoring Database Population                          ║
╚══════════════════════════════════════════════════════════════════════════════╝

📋 This script will:
   1. Test all 20 downloader tools via /api/download
   2. Record results in the health monitoring database
   3. Generate a comprehensive report
   4. Identify tools that need fixing in Phase 3

🔌 Checking database connection...
   ✅ Connected to database

🌐 Checking if development server is running...
   ✅ Development server is running

🔍 Testing 20 downloader tools in GetSavDown catalog...
...
```

### Step 3: Review Test Results

After the script completes, you'll see:

#### Console Summary
- Total tools tested
- Success/failure breakdown
- Failed tools with error details
- Success rate percentage

#### JSON Report
Check `test-results.json` for detailed results:

```powershell
code test-results.json
```

#### Health Dashboard
View results in the admin dashboard:
- **Local:** http://localhost:3000/admin/health
- **Deployed:** https://dev.getsavdown.com/admin/health

---

### Step 4: Verify Database Population

#### Option A: Via Admin Dashboard
1. Navigate to http://localhost:3000/admin/health or https://dev.getsavdown.com/admin/health
2. Verify that you see health data for the 20 downloader tools
3. Check that timestamps, success rates, and recent tests are displayed

#### Option B: Via Prisma Studio
```powershell
npx prisma studio
```

Navigate to:
- `ToolHealth` table: Should show 20 records (one per downloader tool)
- `ToolHealthLog` table: Should show test event logs

#### Option C: Via Direct Database Query
```powershell
# Count records in tool_health table
npx prisma db execute --stdin <<< "SELECT COUNT(*) FROM tool_health;"

# View recent logs
npx prisma db execute --stdin <<< "SELECT * FROM tool_health_logs ORDER BY created_at DESC LIMIT 10;"
```

---

## What Gets Tested

### 20 Downloader Tools (via /api/download)

#### YouTube (5 tools)
- ✅ YouTube Video Downloader
- ✅ YouTube Shorts Downloader  
- ✅ YouTube Playlist Downloader
- ✅ YouTube Thumbnail Downloader
- ✅ YouTube MP3 Downloader

#### TikTok (4 tools)
- ✅ TikTok Video Downloader
- ✅ TikTok MP3 Downloader
- ✅ TikTok Thumbnail Downloader
- ✅ TikTok Photo Downloader

#### Instagram (5 tools)
- ✅ Instagram Reels Downloader
- ✅ Instagram Video Downloader
- ✅ Instagram Photo Downloader
- ✅ Instagram Story Downloader
- ✅ Instagram Profile Picture Downloader

#### Facebook (2 tools)
- ✅ Facebook Video Downloader
- ✅ Facebook Reels Downloader

#### X/Twitter (2 tools)
- ✅ X Video Downloader
- ✅ X GIF Downloader

#### Pinterest (2 tools)
- ✅ Pinterest Video Downloader
- ✅ Pinterest Image Downloader

### 39 Functional Tools (NOT tested by this script)

These tools use different endpoints and functional interfaces:
- Image Tools (10): Background remover, upscaler, compressor, etc.
- Video Tools (5): Video converter, compressor, GIF maker, etc.
- PDF Tools (7): Merge, split, compress, convert, etc.
- AI Tools (8): Thumbnail generator, title generator, etc.
- SEO Tools (5): Meta tags, keywords, schema, etc.
- Utility Tools (4): QR codes, color picker, gradient generator

**Note:** Functional tools will be tested separately in a future phase.

---

## Troubleshooting

### Error: "Development server not responding"
**Solution:** Make sure `npm run dev` is running in a separate terminal

### Error: "Failed to connect to database"
**Solution:** Check that `DATABASE_URL` is set in `.env.local`:
```powershell
Get-Content .env.local | Select-String "DATABASE_URL"
```

### Error: "Module not found"
**Solution:** Install dependencies:
```powershell
npm install
```

### Some tests fail with network errors
**Possible causes:**
1. Rate limiting from social media platforms
2. Test URLs are outdated or removed
3. Network connectivity issues
4. Tools genuinely broken and need fixing (Phase 3)

---

## Next Steps (Phase 3)

After reviewing the test results:

1. **Identify broken tools** from the failed tests
2. **Prioritize fixes** based on:
   - Tool popularity (from catalog keywords)
   - Error frequency in health logs
   - User impact
3. **Fix tool implementations** one by one
4. **Re-run tests** to verify fixes
5. **Monitor health dashboard** for ongoing issues

---

## Expected Results Format

### test-results.json Structure
```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "summary": {
    "totalTools": 59,
    "testedTools": 20,
    "successfulTools": 15,
    "failedTools": 5,
    "skippedTools": 39,
    "unavailableByPolicy": 2,
    "successRate": "75.0"
  },
  "byCategory": {
    "Downloaders": {
      "total": 20,
      "tested": 20,
      "successful": 15,
      "failed": 5
    }
  },
  "results": [
    {
      "slug": "youtube-video-downloader",
      "name": "YouTube Video Downloader",
      "category": "Downloaders",
      "policyStatus": "ENABLED",
      "tested": true,
      "success": true,
      "responseTime": 1234,
      "formatsFound": 5
    }
  ]
}
```

---

## Questions?

- Check the health dashboard: http://localhost:3000/admin/health
- Review error logs in `test-results.json`
- Inspect database in Prisma Studio: `npx prisma studio`
- Check tool health logs table for detailed error messages

---

**Ready to test?** Follow Steps 1-4 above! 🚀
