# IP Blocking System - Quick Start Guide

## 🚀 Quick Setup

### 1. Backend
```bash
cd "WEB 1/backend"
python app.py
# Backend runs on http://localhost:5000
```

### 2. Frontend
```bash
cd "WEB 1/ecommerce-frontend"
npm install  # if needed
npm run dev
# Frontend runs on http://localhost:5173
```

## ✅ Testing the IP Blocking System

### Scenario 1: See How Blocking Works (Development Mode - Recommended)

**Setup:**
- Backend running with DEVELOPMENT_MODE=True (default)
- Your IP (127.0.0.1) is exempt from blocking
- But blocked IPs in database are still recorded

**Steps:**
1. Open two browser windows
2. Window A: http://localhost:5173 (e-commerce)
3. Window B: http://localhost:5000 (threat dashboard)
4. In Window B, trigger an SQL Injection attack
5. Check admin panel: http://localhost:5173/admin/blocked
6. See the attacked IP in the list
7. Click "Unblock" button to test unblock feature

### Scenario 2: Test Full Production Mode Blocking

**Setup:**
1. Stop backend
2. Set environment variable:
   ```bash
   set DEVELOPMENT_MODE=False
   ```
3. Start backend
4. Now ALL IPs are enforced, including localhost

**Steps:**
1. Trigger any attack from the threat dashboard
2. Try accessing e-commerce: http://localhost:5173
3. See the **404 Error Page** with message
4. Go to `/admin/blocked` and click unblock
5. Page auto-refreshes in 3 seconds
6. Access restored!

## 📊 API Endpoints to Test

### Check Your IP Status
```bash
curl http://localhost:5000/check-ip-status
```

**Response:**
```json
{
  "ip": "127.0.0.1",
  "is_localhost": true,
  "development_mode": true,
  "blocked": false,
  "message": "Development mode: Localhost is not blocked."
}
```

### Get All Blocked IPs
```bash
curl http://localhost:5000/blocked
```

### Server Health Check
```bash
curl http://localhost:5000/check-health
```

### Get Server Config (Debug)
```bash
curl http://localhost:5000/api/config
```

## 🎯 Key Pages

| Page | URL | Purpose |
|------|-----|---------|
| **Home** | http://localhost:5173 | Browse products |
| **Admin Blocked IPs** | http://localhost:5173/admin/blocked | Manage blocked IPs |
| **Blocked Error Page** (Auto, don't visit directly) | http://localhost:5173/ip-blocked | Shows when IP blocked |
| **Threat Dashboard** | http://localhost:5000 | Trigger attacks |

## 🔒 Real IP Detection

### How It Detects Real IP:
1. **Socket Connection** (Direct) - Primary
2. **X-Forwarded-For Header** (If TRUST_PROXY=True)
3. **X-Real-IP Header** (If TRUST_PROXY=True)

### For Localhost Development:
```
Detected IP: 127.0.0.1
Development Mode: true
Blocked: false (localhost is exempt)
```

### For Production (Remote):
```
Detected IP: 192.168.1.50  (Real customer IP)
Development Mode: false
Blocked: Check blocked_ips table
```

## 🛑 Blocking Flow

```
┌─────────────────────────────────────────────────┐
│ 1. Threat Attack Detected                       │
│    (SQL Injection, Brute Force, etc.)           │
└────────────────┬────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────┐
│ 2. Backend Calls:                               │
│    get_client_ip() → Real IP                    │
│    add_or_update_blocked_ip(ip, reason)         │
└────────────────┬────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────┐
│ 3. IP Stored in Database with:                  │
│    - IP address                                 │
│    - Reason (SQL Injection)                     │
│    - Timestamps                                 │
│    - Block expiry (1 hour default)              │
└────────────────┬────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────┐
│ 4. User Tries to Access E-commerce              │
│    AppWrapper checks IP via /check-ip-status    │
└────────────────┬────────────────────────────────┘
                 ↓
                 Is blocked?
                 /       \
               YES        NO
               /           \
              ↓             ↓
        Show 404      Show E-commerce
        Error Page    Normally
              │
              ↓
     Auto-check every 3 sec
              │
              ↓
        After Admin Unblocks
              │
              ↓
     Auto-redirect to home
```

## 📱 What Users See

### When Blocked (404 Page):
```
⛔
404 - Access Denied

Your IP address has been temporarily blocked due to 
suspicious activity detected on our platform.

Your IP: 192.168.1.50

Why was I blocked?
• Multiple failed login attempts
• SQL injection attempt detected
• Brute force attack detected
• ...

[Checking for unblock... ⏳]
```

### When Unblocked (Auto-redirects):
```
✓
Access Restored

Your IP has been unblocked. Redirecting to home...

[Auto-refresh in 2 seconds]
```

## 👨‍💼 Admin Operations

### View Blocked IPs
```
Path: /admin/blocked

Columns:
- IP Address
- Reason
- First Seen
- Last Seen
- Blocked Until
- Count
- Action (Unblock button)
```

### Unblock an IP
1. Click "Unblock" button next to IP
2. Confirmation toast appears
3. IP removed from database
4. SSE notifies subscribers
5. User's page auto-refreshes in 3 seconds
6. User regains access

## 🔧 Controls & Configuration

### Development Mode (Default - Recommended for Dev)
```bash
# Enable (default)
set DEVELOPMENT_MODE=True
python app.py

# Now:
# ✅ Your IP (127.0.0.1) is NEVER blocked
# ✅ Can trigger attacks for testing
# ✅ Blocked IPs still recorded in DB
# ✅ Can view/unblock from admin panel
```

### Production Mode (Use on Production Server)
```bash
# Disable
set DEVELOPMENT_MODE=False
python app.py

# Now:
# 🔒 ALL IPs enforced (including localhost)
# 🔒 Users get real 404 when blocked
# 🔒 Proper security for production
```

### Proxy Mode (If Behind Reverse Proxy)
```bash
set TRUST_PROXY=True
python app.py

# Now:
# ✅ Reads X-Forwarded-For header
# ✅ Reads X-Real-IP header
# ✅ Sees real customer IP instead of proxy
```

## 🐛 Troubleshooting

### IP Not Blocking
**Check:**
- Is DEVELOPMENT_MODE=False? (if testing blocking)
- Is attack being detected? (check logs)
- Is /check-ip-status returning blocked:true?
  ```bash
  curl http://localhost:5000/check-ip-status
  ```

### Admin Can't Unblock
**Check:**
- Is admin logged in?
- Is backend running?
- Check browser console for errors
- Check server logs

### Wrong IP Detected
**Check:**
- Are you behind a proxy?
- Set TRUST_PROXY=True if yes
- Check X-Forwarded-For header
  ```bash
  curl -H "X-Forwarded-For: 10.0.0.1" http://localhost:5000/check-ip-status
  ```

## 📝 Files Changed

**Created (New):**
- `src/services/ipBlockingService.js`
- `src/pages/IPBlocked.jsx`
- `src/components/styles/IPBlocked.css`
- `src/AppWrapper.jsx`

**Modified (Existing):**
- `src/App.jsx` - Integrated AppWrapper
- `src/routes/AppRoutes.jsx` - Added /ip-blocked route
- `src/pages/BlockedIPs.jsx` - Added unblock functionality

## ✨ Key Points

✅ **Real IP Detection** - Not localhost static, detects actual client IP
✅ **Automatic Blocking** - IPs blocked when attacks detected
✅ **Beautiful UI** - 404 error page with animations
✅ **Admin Control** - One-click unblocking
✅ **Auto-Check** - Every 3 seconds to detect restoration
✅ **Zero Breaking** - All existing features intact
✅ **Production Ready** - Configurable for dev/prod

## 🎓 Next Steps

1. **Test Development Mode**: Trigger attacks, see blocking
2. **Test Admin Unblock**: Unblock IPs from admin panel
3. **Test Production Mode**: Set DEVELOPMENT_MODE=False
4. **Check Real IP**: Verify IP detection works
5. **Deploy**: Use production settings on live server
