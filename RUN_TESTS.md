# Quick Start: Run Downloader Tests

## 🚀 Two-Step Process

### Terminal 1: Start Dev Server
```powershell
cd d:\Vid\social-media-downloader
npm run dev
```
✅ Wait for "Ready" message, then leave this running

---

### Terminal 2: Run Tests
```powershell
cd d:\Vid\social-media-downloader
npx tsx scripts/test-all-tools.ts
```
✅ This will test all 20 downloader tools and populate the health database

---

## 📊 View Results

**Console:** See summary after tests complete

**JSON Report:** `test-results.json` in project root

**Health Dashboard:**
- Local: http://localhost:3000/admin/health
- Deployed: https://dev.getsavdown.com/admin/health

**Database:** `npx prisma studio` → Check `ToolHealth` and `ToolHealthLog` tables

---

## ✅ What This Tests

**20 Downloader Tools:**
- YouTube (5): Video, Shorts, Playlist, Thumbnail, MP3
- TikTok (4): Video, MP3, Thumbnail, Photos
- Instagram (5): Reels, Video, Photo, Story, Profile Picture
- Facebook (2): Video, Reels
- X/Twitter (2): Video, GIF
- Pinterest (2): Video, Image

**NOT tested:** 39 functional tools (Image, Video, PDF, AI, SEO, Utility) — tested separately

---

## ⏱️ Expected Duration

**~2-3 minutes** (20 tools × ~500ms delay + network time)

---

## 🎯 Success Criteria

✅ Script completes without fatal errors
✅ `test-results.json` file created
✅ Health dashboard shows populated data
✅ Database has records in `tool_health` and `tool_health_logs` tables

---

**Full documentation:** See `TESTING_INSTRUCTIONS.md`
