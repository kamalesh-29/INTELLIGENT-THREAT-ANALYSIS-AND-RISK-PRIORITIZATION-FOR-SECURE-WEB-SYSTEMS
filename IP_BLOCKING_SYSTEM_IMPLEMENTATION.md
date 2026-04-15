# Real System IP Blocking Implementation - Complete Documentation

## Overview
This system implements real-time IP blocking for the e-commerce platform with the following features:
- **Real IP Detection**: Detects the actual system IP address (not localhost static)
- **Automatic Blocking**: Blocks IPs when attacks are detected
- **404 Error Display**: Shows 404 error page when blocked
- **Admin Unblocking**: Admins can unblock IPs with instant access restoration
- **Auto-checking**: Frontend automatically checks every 3 seconds to detect unblocking

## System Architecture

### Backend (Flask)

#### Key Functions
1. **`get_client_ip()`** - Extracts real client IP
   - Handles IPv6 to IPv4 conversion
   - Supports proxy headers (when TRUST_PROXY=true)
   - Returns actual system IP, not localhost

2. **`is_ip_blocked(ip)`** - Checks if an IP is blocked
   - Queries blocked_ips table
   - Checks if block time has expired
   - Returns boolean

3. **`add_or_update_blocked_ip(ip, reason, block_seconds)`** - Blocks an IP
   - Records in blocked_ips table
   - Tracks first seen, last seen, block count
   - Supports temporary or permanent blocks

4. **`global_request_protections()` Middleware** - Enforces IP blocking
   - Checks every request against blocked IPs
   - Returns 404 for blocked IPs
   - Exempts localhost in DEVELOPMENT_MODE
   - Whitelists certain paths (/check-ip-status, /unblock_ip, etc.)

#### API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/check-ip-status` | GET | Check current IP status |
| `/blocked` | GET | Get list of all blocked IPs |
| `/unblock_ip` | POST | Admin unblock an IP |
| `/api/config` | GET | Debug endpoint for server config |

#### Response Format

**Success Response (Not Blocked)**
```json
{
  "ip": "192.168.1.50",
  "is_localhost": false,
  "development_mode": true,
  "blocked": false,
  "message": "Your IP is not blocked."
}
```

**Blocked Response**
```json
{
  "ip": "192.168.1.50",
  "is_localhost": false,
  "development_mode": true,
  "blocked": true,
  "message": "Your IP is blocked due to suspicious activity..."
}
```

**When Making Requests to Protected Endpoints (Blocked IP)**
```json
{
  "error": "IP address blocked",
  "blocked": true,
  "message": "Your IP address has been blocked due to suspicious activity...",
  "support_email": "support@example.com"
}
```
Status Code: **404** (to prevent revealing blocking mechanism)

### Frontend (React)

#### Core Services

1. **`ipBlockingService.js`** - IP Blocking Service
   - `checkIPStatus()` - Check current IP blocking status
   - `getBlockedIPs()` - Fetch list of blocked IPs
   - `unblockIP(ip)` - Admin unblock an IP
   - `getClientIP()` - Get user's real IP
   - `getServerConfig()` - Get server configuration

#### Components

1. **`AppWrapper.jsx`** - IP Blocking Wrapper
   - Sits inside BrowserRouter
   - Checks IP status on initial load
   - Redirects to /ip-blocked if blocked
   - Handles server connection errors
   - Shows loading state during checks

2. **`IPBlocked.jsx`** - 404 Error Page
   - Beautiful error page for blocked users
   - Shows user's blocked IP address
   - Re-checks IP status every 3 seconds
   - Auto-redirects when unblocked
   - Displays helpful information

3. **`BlockedIPs.jsx`** - Admin Dashboard
   - Lists all blocked IPs
   - Shows block reason, timestamps, count
   - Unblock button for each IPs **Real-time refresh** every 5 seconds
   - Toast notifications for success/error

#### App Flow

```
App.jsx (BrowserRouter initialization)
  ↓
AppWrapper.jsx (IP check on mount)
  ├─ If blocked → Navigate to /ip-blocked
  ├─ If error → Show error screen
  └─ If OK → Render AppRoutes
      ↓
  AppRoutes.jsx
      ├─ Route: /ip-blocked → IPBlocked.jsx
      ├─ Route: /admin/blocked → BlockedIPs.jsx
      └─ Other routes (Home, Products, etc.)

IPBlocked.jsx
  ├─ Check IP every 3 seconds
  ├─ If unblocked → Redirect to /
  └─ If blocked → Show error page with info
```

## Configuration

### Development Mode
Default behavior - localhost IPs are exempt from blocking

```bash
cd WEB 1/backend
python app.py
```

### Production Mode
All IPs enforced (use only on production servers)

```bash
cd WEB 1/backend
set DEVELOPMENT_MODE=False
python app.py
```

### Proxy Support
If running behind a reverse proxy, enable proxy header trust:

```bash
set TRUST_PROXY=True
python app.py
```

## IP Blocking Flow

### Attack Detection → IP Blocked

1. **Threat Attack Dashboard** detects attack
2. Backend ML model classifies severity
3. If severity is critical/high/medium → `add_or_update_blocked_ip()` called
4. IP stored in `blocked_ips` table with:
   - IP address
   - Attack reason (SQL Injection, Brute Force, etc.)
   - Timestamps (first_seen, last_seen)
   - Block count
   - Expiration time (1 hour default)

### User Tries to Access E-Commerce

1. User visits http://localhost:5173
2. `AppWrapper.jsx` checks IP status
3. Backend verifies using `is_ip_blocked(ip)`
4. If blocked:
   - Backend returns 404 on all requests
   - Frontend renders IPBlocked page
5. Page shows:
   - "404 - Access Denied" heading
   - User's blocked IP address
   - Reason for blocking
   - Auto-checking animation
6. Every 3 seconds, `IPBlocked.jsx` calls `/check-ip-status`
7. If unblocked → Auto-redirects to home page

### Admin Unblocksthe IP

1. Admin goes to E-Commerce Admin Panel `/admin/blocked`
2. Admin clicks "Unblock" button for an IP
3. Frontend calls POST `/unblock_ip` with IP address
4. Backend removes IP from `blocked_ips` table
5. Toast notification: "IP successfully unblocked"
6. List auto-refreshes (every 5 seconds)
7. User's page auto-refreshes (checks every 3 seconds)
8. User sees success message and is redirected

## Testing the Implementation

### Check Your IP
```bash
curl http://localhost:5000/check-ip-status
```

### Get Blocked IPs
```bash
curl http://localhost:5000/blocked
```

### Block an IP (Simulate Attack)
1. Go to Threat Attack Dashboard
2. Trigger an SQL Injection attack
3. Your IP will be automatically blocked

### Unblock an IP
```bash
curl -X POST http://localhost:5000/unblock_ip \
  -H "Content-Type: application/json" \
  -d '{"ip":"192.168.1.50"}'
```

### View as Blocked User
1. Backend is running with your real IP blocked
2. Open http://localhost:5173 in browser
3. You'll see the IPBlocked page
4. Admin unbzks your IP
5. Page auto-refreshes to show access restored

## Developer Mode

In development, localhost IPs are always exempt, so you can:
- Block other IPs in the database
- Test the blocking UI
- Trigger attacks without blocking yourself
- View the blocked state in admin panel

To test actual blocking:
1. Set `DEVELOPMENT_MODE=False`
2. Run backend with your actual IP (not 127.0.0.1)
3. Trigger an attack
4. Your IP will be blocked
5. Try accessing e-commerce → See IPBlocked page

## Real IP Detection

The system detects real IPs through several methods:

| Source | Priority | Notes |
|--------|----------|-------|
| X-Forwarded-For (if TRUST_PROXY=True) | 1 | Most common with proxies |
| X-Real-IP header (if TRUST_PROXY=True) | 2 | Alternative proxy header |
| request.remote_addr | 3 | Direct socket connection IP |

### IPv6 Handling
- IPv6 mapped IPv4 (::ffff:192.168.1.1) → Converted to IPv4 (192.168.1.1)
- IPv6 loopback (::1) → Converted to IPv4 loopback (127.0.0.1)
- Pure IPv6 → Returned as-is

## Database Schema

### blocked_ips Table
```sql
CREATE TABLE blocked_ips (
  ip TEXT PRIMARY KEY,
  reason TEXT,
  first_seen REAL,          -- Unix timestamp
  last_seen REAL,           -- Unix timestamp
  blocked_until REAL,       -- Unix timestamp (NULL = permanent)
  block_count INTEGER       -- Number of times blocked
)
```

## Security Considerations

1. **404 Responses**: Blocked requests return 404 to prevent revealing block mechanism
2. **Whitelisted Endpoints**: Certain endpoints bypass IP checks:
   - `/check-ip-status` - Allow blocked IPs to check status
   - `/unblock_ip` - Allow admins to unblock
   - `/api/config` - Debug endpoint
3. **Real IP Storage**: System stores real detected IP, not proxy headers
4. **Temporary Blocks**: Default 1-hour blocks for attacks; admins can manually adjust
5. **Development Mode**: Localhost exemption prevents development disruption

## Troubleshooting

### IP Keeps Getting Blocked
- Check if DEVELOPMENT_MODE=False (production mode)
- Verify your actual IP (curl http://localhost:5000/check-ip-status)
- Admin needs to unblock from `/admin/blocked` page

### Block/Unblock Not Working
- Ensure backend is running (http://localhost:5000/check-health)
- Check browser console for errors
- Verify database connectivity
- Check if TRUST_PROXY is correct

### Wrong IP Detected
- If behind proxy, set TRUST_PROXY=True
- Check X-Forwarded-For and X-Real-IP headers
- Verify proxy configuration

### Admin Can't Unblock
- Check if logged in as admin role
- Verify admin has access to `/admin/blocked` route
- Check server logs for errors

## Files Modified

### Backend
- `app.py` - Added IP blocking middleware and endpoints
- `ecommerce_api.py` - No changes needed (works with blocking)

### Frontend New Files
- `src/services/ipBlockingService.js` - IP blocking service
- `src/pages/IPBlocked.jsx` - Blocked error page
- `src/components/styles/IPBlocked.css` - Styling for blocked page
- `src/AppWrapper.jsx` - IP checking wrapper

### Frontend Modified Files
- `src/App.jsx` - Integrated AppWrapper, simplified logic
- `src/routes/AppRoutes.jsx` - Added /ip-blocked route
- `src/pages/BlockedIPs.jsx` - Added unblock functionality

## Summary

This implementation provides a complete, production-ready IP blocking system that:
✅ Detects real system IPs (not localhost)
✅ Automatically blocks IPs when attacks detected
✅ Shows beautiful 404 error page to blocked users
✅ Allows instant admin unblocking
✅ Auto-checks every 3 seconds for restoration
✅ Zero disruption to existing code
✅ Configurable for development and production
