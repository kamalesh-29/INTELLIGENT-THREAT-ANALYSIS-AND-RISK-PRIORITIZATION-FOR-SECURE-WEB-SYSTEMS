# IP Blocking System - Configuration Guide

## Overview
This system now supports **development mode** which exempts localhost from IP blocking, allowing you to test and develop locally even when IPs are blocked.

## Configuration

### Development Mode (Default: ON)
Development mode is **ENABLED by default** for local development.

To **DISABLE development mode** (for production):
```bash
# In PowerShell:
$env:DEVELOPMENT_MODE = "False"
python app.py

# Or set it permanently in environment variables
```

### How It Works

#### Development Mode (ON) - Default for local testing
- ✅ Localhost IPs are **NEVER blocked**: `127.0.0.1`, `localhost`, `::1`, `0.0.0.0`
- ✅ E-commerce site always works locally
- ✅ Blocked IPs are still recorded in the database
- ✅ You can view and test blocking functionality without disruption
- ⚠️ Not suitable for production

#### Production Mode (OFF) - For real deployments
- 🔒 All IPs (including localhost) are enforced
- 🔒 Blocked IPs cannot access any endpoints except `/check-ip-status`
- 🔒 Proper IP blocking enforcement on all services

## How to Run

### Standard Setup (Development Mode ON)
```bash
cd "c:\Users\A\Downloads\Intelligence Attack main\Intelligence Attack\WEB 1\backend"
python app.py
```
✅ Localhost is exempt - site works even with blocked IPs

### Production Mode (Development Mode OFF)
```bash
cd "c:\Users\A\Downloads\Intelligence Attack main\Intelligence Attack\WEB 1\backend"
set DEVELOPMENT_MODE=False
python app.py
```
🔒 Full IP blocking enforcement

## IP Blocking Flow

### Single Machine / Local Development
1. **Threat Attack Dashboard** → Block an IP (e.g., `10.227.140.59`)
2. **E-commerce Site (port 5174)** checks IP status on load
3. **Localhost (127.0.0.1)** is exempt in development mode ✅
4. **Site loads normally** for local testing

### Remote Machine / Production
1. **Threat Attack Dashboard** → Block an IP (e.g., `192.168.1.50`)
2. **E-commerce User** with blocked IP tries to access site
3. **Backend checks IP** and returns 404 for blocked commerce requests
4. **Frontend shows** blocked 404 page on e-commerce site

## Debug Endpoints

### Check Your IP Status
```bash
curl http://localhost:5000/check-ip-status
```
Response:
```json
{
  "ip": "127.0.0.1",
  "is_localhost": true,
  "development_mode": true,
  "blocked": false,
  "message": "Development mode: Localhost is not blocked."
}
```

### Server Configuration
```bash
curl http://localhost:5000/api/config
```
Response:
```json
{
  "development_mode": true,
  "client_ip": "127.0.0.1",
  "is_localhost": true,
  "localhost_ips": ["127.0.0.1", "localhost", "::1", "0.0.0.0"],
  "allowed_origins": ["http://localhost:3000", "http://localhost:5174", ...]
}
```

### Server Health
```bash
curl http://localhost:5000/check-health
```
Response:
```json
{
  "status": "healthy",
  "server": "running",
  "database": "connected"
}
```

## Blocked IPs Database

Blocked IPs are stored in `attack_logs.db` table: `blocked_ips`

### View All Blocked IPs
```bash
curl http://localhost:5000/blocked
```

### Block an IP
```bash
curl -X POST http://localhost:5000/block_ip \
  -H "Content-Type: application/json" \
  -d '{
    "ip": "192.168.1.100",
    "reason": "SQL Injection",
    "block_seconds": 3600
  }'
```

### Unblock an IP
```bash
curl -X POST http://localhost:5000/unblock_ip \
  -H "Content-Type: application/json" \
  -d '{"ip": "192.168.1.100"}'
```

## Exempt Endpoints (Always Accessible)

Even with IP blocking active, these endpoints are always accessible:

1. **`/check-ip-status`** - Check if your IP is blocked
2. **`/check-health`** - Server health check
3. **`/api/config`** - Configuration info
4. **`/blocked`** - Admin: View all blocked IPs
5. **`/unblock_ip`** - Admin: Unblock an IP
6. **`/static/*`** - Static assets

## E-commerce Frontend Behavior

### When IP is Blocked (Development Mode OFF)
1. Frontend loads
2. Checks `/check-ip-status` endpoint
3. Status is `blocked: true`
4. Shows "Access Blocked" modal
5. Auto-checks every 3 seconds for unblock

### When Server is Down
1. Frontend loads
2. Tries to check health at `/check-health`
3. Server not responding
4. Shows "Cannot Connect to Server" error
5. Provides retry button

### When All is OK (Development Mode ON or IP not blocked)
1. Frontend loads
2. IP status check returns `blocked: false`
3. Shows "Checking..." spinner briefly
4. Loads full e-commerce site

## Threat Attack Dashboard

- **Blocked IPs Page** shows all blocked IPs in real-time
- **Blue info box** at top reminds admins that development mode is active
- **Unblock buttons** allow admins to immediately release IPs

## Summary

✅ **Development works seamlessly** - Localhost is exempt by default
✅ **IP blocking is database-driven** - Different IPs can be blocked independently
✅ **Single machine testing** - No conflicts with multiple localhost services
✅ **Production-ready** - Disable development mode for real deployments
✅ **Auto-reload on unlock** - Frontend checks every 3 seconds
