================================================================================
                    ATTACK DETECTION & PROTECTION SYSTEM
                         8 Attack Types Overview
================================================================================

This intelligent threat detection system monitors and blocks 8 different attack types
in real-time. Each attack is detected, logged, and the attacking IP is blocked 
automatically. Below is a complete guide to each attack type.

================================================================================
                              ATTACK TYPES
================================================================================

1. SQL INJECTION [CRITICAL]
   ━━━━━━━━━━━━━━━━━━━━━━━━
   
   DESCRIPTION:
   Attempts to inject SQL code into database queries to gain unauthorized access,
   steal data, or modify/delete database contents.
   
   DETECTION METHOD:
   - Scans login/search input for SQL patterns
   - Checks for keywords: DROP, INSERT, UPDATE, DELETE, EXEC, UNION, SELECT
   - Detects comment syntax: --, /* */
   - Identifies bypass patterns: ' OR '1'='1, ' OR 1=1
   
   DETECTION LOCATION:
   File:     WEB 1/backend/app.py
   Function: login() and search endpoints
   Lines:    ~750-770 (has_high_confidence_sql function)
   
   ATTACK TRIGGERS:
   - POST /login with SQL patterns in email/password fields
   - GET /search with SQL injection in query parameters
   
   BLOCKING ACTION:
   ✓ Block IP for 3600 seconds (1 hour)
   ✓ Record event with "SQL Injection" reason
   ✓ Log the malicious payload
   ✓ Store in blocked_ips table

---

2. CROSS-SITE REQUEST FORGERY (CSRF) [CRITICAL]
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   
   DESCRIPTION:
   Automated bot attempts to forge requests from users to perform unwanted actions
   like form submissions or payment processing without proper authorization headers.
   
   DETECTION METHOD:
   - Detects missing Origin/Referer headers on form POSTs
   - Identifies suspicious User-Agents (bots, curl, postman, scrapy)
   - Checks for missing X-Requested-With header
   - Validates Content-Type headers (application/x-www-form-urlencoded, multipart/form-data)
   
   DETECTION LOCATION:
   File:     WEB 1/backend/app.py
   Function: _is_csrf_attempt()
   Lines:    ~140-180
             global_request_protections() - Line 195
   
   ATTACK TRIGGERS:
   - POST requests with suspicious User-Agent strings
   - Form submissions without proper CSRF tokens
   - Requests with missing Origin header from unauthorized sources
   
   BLOCKING ACTION:
   ✓ Block IP for 3600 seconds (1 hour)
   ✓ Record as CSRF attack
   ✓ Log request details and User-Agent
   ✓ Return 403 Forbidden

---

3. BRUTE FORCE [LOW]
   ━━━━━━━━━━━━━━━
   
   DESCRIPTION:
   Repeated failed login attempts to guess user credentials by trying multiple
   passwords or usernames.
   
   DETECTION METHOD:
   - Tracks failed login attempts per IP address
   - Tracks failed attempts per email address
   - Thresholds: 5+ failed attempts = brute force
   - Time window: 15 minute rolling window
   
   DETECTION LOCATION:
   File:     WEB 1/backend/app.py
   Function: login()
   Database: failed_logins table (IP-based)
             failed_logins_user table (Email-based)
   Lines:    ~500-520, ~560-580
   
   ATTACK TRIGGERS:
   - 5+ failed login attempts from same IP in 15 minutes
   - 5+ failed attempts for same email across different IPs
   - POST /login with incorrect credentials repeatedly
   
   BLOCKING ACTION:
   ✓ Block IP for configured time
   ✓ Record failed attempt
   ✓ Generate "Brute Force" event
   ✓ Blacklist email from that IP temporarily
   ✓ Lock account after 10 attempts

---

4. COMMAND INJECTION [CRITICAL]
   ━━━━━━━━━━━━━━━━━━━━━━━━━
   
   DESCRIPTION:
   Injection of arbitrary system commands through input fields, attempting to
   execute OS-level commands on the server.
   
   DETECTION METHOD:
   - Scans for shell command patterns in input
   - Checks for command separators: ; && || | `
   - Detects system command keywords: bash, sh, cmd, powershell
   - Identifies code execution patterns in payloads
   
   DETECTION LOCATION:
   File:     WEB 1/backend/app.py
   Function: predict() endpoint
   Lines:    ~700-800 (AI model predictions)
   
   ATTACK TRIGGERS:
   - POST /predict with command injection payloads
   - Input containing bash/shell metacharacters
   - System command execution attempts
   
   BLOCKING ACTION:
   ✓ Block IP for 3600 seconds (1 hour)
   ✓ Record as "Command Injection"
   ✓ Log full payload for forensics
   ✓ Mark severity as CRITICAL

---

5. DIRECTORY TRAVERSAL [CRITICAL]
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   
   DESCRIPTION:
   Attempts to access files/directories outside intended scope by using path
   traversal sequences like ../ to navigate the file system.
   
   DETECTION METHOD:
   - Scans for path traversal patterns: ../ ..\ ..%252f
   - Detects null byte injection: %00
   - Checks for absolute paths being accessed
   - Monitors for access to sensitive files: /etc/passwd, /windows/system32
   
   DETECTION LOCATION:
   File:     WEB 1/backend/app.py
   Function: predict() endpoint
   Lines:    ~700-800 (AI model predictions)
   
   ATTACK TRIGGERS:
   - POST /predict with path traversal characters
   - Requests containing ../ patterns
   - Attempts to access system configuration files
   
   BLOCKING ACTION:
   ✓ Block IP for 3600 seconds
   ✓ Record as "Directory Traversal"
   ✓ Log attempted path being accessed
   ✓ Mark severity as CRITICAL

---

6. CROSS-SITE SCRIPTING (XSS) [MEDIUM]
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   
   DESCRIPTION:
   Injection of malicious JavaScript code into web pages to be executed in
   users' browsers, stealing cookies, sessions, or performing unauthorized actions.
   
   DETECTION METHOD:
   - Scans for JavaScript tags: <script>, <iframe>, <img onerror=
   - Detects event handlers: onclick, onload, onmouseover, onerror
   - Identifies encoded payloads: &#x, %3c, %3e
   - Checks for data URIs: data:text/html
   
   DETECTION LOCATION:
   File:     WEB 1/backend/app.py
   Function: predict() endpoint (AI model)
   Database: Logged as attack class in predictions
   Lines:    ~700-800
   
   ATTACK TRIGGERS:
   - POST /predict with XSS payload
   - HTML/JavaScript code in input fields
   - Script injection attempts
   
   BLOCKING ACTION:
   ✓ Block IP for configured time
   ✓ Record as "XSS" attack
   ✓ Log HTML payload (escaped for safety)
   ✓ Mark severity as MEDIUM

---

7. DENIAL OF SERVICE (DoS) [MEDIUM]
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━════
   
   DESCRIPTION:
   Overwhelming the server with requests to make services unavailable to
   legitimate users.
   
   DETECTION METHOD:
   - Rate limiting per IP
   - Abnormal request patterns from single IP
   - Excessive login attempts
   - Repeated endpoint hits in short time
   - Large payload submissions
   
   DETECTION LOCATION:
   File:     WEB 1/backend/app.py
   Function: predict() endpoint (through AI model classification)
   Lines:    ~700-800
   
   ATTACK TRIGGERS:
   - Rapid-fire requests from single IP
   - Multiple simultaneous connections
   - Large file uploads
   - Repeated payload submissions
   
   BLOCKING ACTION:
   ✓ Block IP for 1800 seconds (30 minutes)
   ✓ Record as "DoS" attack
   ✓ Log attack signature
   ✓ Mark severity as MEDIUM

---

8. PAYMENT ANOMALY [CRITICAL]
   ━━━━━━━━━━━━━━━━━━━━━━━
   
   DESCRIPTION:
   Suspicious payment-related requests showing signs of fraud, unauthorized
   transactions, or payment processing abuse.
   
   DETECTION METHOD:
   - Detects unusual payment amounts (too high/low/zero)
   - Checks for repeated card numbers across different users
   - Monitors for suspicious payment patterns
   - Identifies mismatched billing/shipping addresses
   - Flags high-risk countries or payment methods
   
   DETECTION LOCATION:
   File:     WEB 1/backend/app.py
   Function: /payment endpoint
   Lines:    ~1050-1150 (Payment processing)
   
   ATTACK TRIGGERS:
   - POST /payment with suspicious data
   - Multiple payment attempts from same card
   - Unusual transaction amounts
   - Rapid payment succession
   
   BLOCKING ACTION:
   ✓ Block IP for 3600 seconds (1 hour)
   ✓ Record as "Payment Anomaly"
   ✓ Cancel/reject the transaction
   ✓ Mark severity as CRITICAL
   ✓ Alert administrators

================================================================================
                        SEVERITY LEVELS
================================================================================

CRITICAL (Red) 🔴
├─ Command Injection
├─ SQL Injection
├─ CSRF
├─ Payment Anomaly
└─ Directory Traversal
BLOCK DURATION: 1 hour (3600 seconds)

MEDIUM (Orange) 🟠
├─ XSS
└─ DoS
BLOCK DURATION: 30 minutes - 1 hour

LOW (Yellow) 🟡
└─ Brute Force
BLOCK DURATION: 15 minutes - 30 minutes

INFO (Green) 🟢
└─ Normal traffic
BLOCK DURATION: None

================================================================================
                        KEY FILES & LOCATIONS
================================================================================

BACKEND FILE:
  Location: WEB 1/backend/app.py
  
  Key Functions:
  ├─ login()                  → Brute Force & SQL Injection detection
  ├─ predict()               → ML-based attack classification
  ├─ _is_csrf_attempt()      → CSRF detection
  ├─ payment endpoint        → Payment Anomaly detection
  ├─ search endpoint         → SQL Injection detection
  └─ global_request_protections()  → IP blocking enforcement

FRONTEND - THREAT ATTACK DASHBOARD:
  Location: Threat_attack/src/pages/BlockedIPs.jsx
  Purpose:  Display blocked IPs with reasons and allow admins to unblock

FRONTEND - E-COMMERCE:
  Location: WEB 1/ecommerce-frontend/src/App.jsx
  Purpose:  Check if user's IP is blocked and show blocking modal

DATABASE:
  File: WEB 1/backend/attack_logs.db
  
  Tables:
  ├─ logs                    → All detected attacks
  ├─ log_details             → Attack payload and metadata
  ├─ blocked_ips             → Currently blocked IPs
  ├─ failed_logins           → Per-IP failed attempts
  └─ failed_logins_user      → Per-email failed attempts

AI MODEL:
  Files:
  ├─ attack_model.pkl        → Trained ML classifier
  ├─ scaler.pkl              → Feature scaler
  └─ label_encoder.pkl       → Attack type encoder

DATASET:
  File: attack_dataset.csv
  Contains: 1000+ labeled attack samples for training

================================================================================
                        HOW THE SYSTEM WORKS
================================================================================

1. REQUEST ARRIVES
   ↓
2. IP EXTRACTION (handles proxies via X-Forwarded-For)
   ↓
3. CHECK IF IP ALREADY BLOCKED
   ↓
4. IF BLOCKED → Return 403 Forbidden
   ↓
5. IF NOT BLOCKED → Analyze for threats:
   a) Input validation (SQL, Command Injection, etc.)
   b) Request pattern analysis (CSRF, DoS)
   c) Brute force detection (login attempts)
   d) ML model prediction (7+ attack types)
   ↓
6. IF THREAT DETECTED → Block IP & Record Event
   ↓
7. UPDATE DASHBOARD IN REAL-TIME
   ↓
8. RETURN RESPONSE TO CLIENT

================================================================================
                        BLOCKING WORKFLOW
================================================================================

When Attack Detected:
  1. Add IP to blocked_ips table with reason
  2. Record detailed event in logs table
  3. Send real-time update to dashboard via WebSocket
  4. Return 403 Forbidden to client
  5. Future requests from that IP auto-rejected

Dashboard Updates:
  1. Admin sees new IP in Blocked IP List
  2. Shows attack type (SQL Injection, CSRF, etc.)
  3. Shows timestamp and block count
  4. Admin can manually unblock if needed
  5. List auto-refreshes every 5 seconds

E-Commerce Enforcement:
  1. Frontend checks /check-ip-status on load
  2. If blocked=true, shows blocking modal
  3. Auto-checks every 3 seconds for unblock
  4. Once unblocked, site automatically reloads

================================================================================
                        CONFIGURATION
================================================================================

IP BLOCKING:
  Development Mode: ON (localhost exempt)
  Environment Variable: DEVELOPMENT_MODE
  Default: True (set to False for production)

BLOCK DURATIONS:
  Critical Attacks: 3600 seconds (1 hour)
  Medium Attacks:   1800 seconds (30 minutes)
  Low Attacks:      900 seconds (15 minutes)
  
  → Configurable in add_or_update_blocked_ip() function

BRUTE FORCE THRESHOLDS:
  Max Failed Attempts (IP): 5
  Max Failed Attempts (Email): 10
  Time Window: 15 minutes
  → Configurable in login() function

DATABASE:
  File: attack_logs.db (auto-created on startup)
  Location: WEB 1/backend/attack_logs.db

ML MODEL:
  Training Data: attack_dataset.csv
  Attack Types: 8 (SQL, XSS, Brute Force, etc.)
  Models: attack_model.pkl, scaler.pkl, label_encoder.pkl

================================================================================
                        SECURITY FEATURES
================================================================================

✓ Real-time threat detection using Machine Learning
✓ IP-based blocking with configurable durations
✓ Automatic email & IP-level brute force protection
✓ CSRF token validation
✓ XSS output encoding via html.escape()
✓ SQL pattern detection with regex
✓ Command injection detection
✓ Directory traversal prevention
✓ Payment anomaly detection
✓ Request origin validation
✓ Proxy-aware IP detection (X-Forwarded-For header)
✓ Development mode for safe local testing
✓ Real-time dashboard with live updates
✓ Auto-blocking with full audit trail

================================================================================
                        TESTING ATTACKS
================================================================================

To test attack detection (on localhost):

1. SQL INJECTION:
   POST /login
   Body: {"email": "' OR '1'='1", "password": "test"}

2. CSRF:
   POST with curl (no Origin header, suspicious User-Agent)

3. BRUTE FORCE:
   Send 5+ failed logins from same IP in 15 minutes

4. XSS:
   POST /search: {"query": "<script>alert('XSS')</script>"}

5. DoS:
   Send 100+ requests rapidly from same IP

6. COMMAND INJECTION:
   POST /predict: {"payload": "; rm -rf /"}

7. DIRECTORY TRAVERSAL:
   POST /predict: {"payload": "../../etc/passwd"}

8. PAYMENT ANOMALY:
   POST /payment: {"amount": 999999, "card": ...}

================================================================================
                        ADMIN OPERATIONS
================================================================================

View Blocked IPs:
  GET /blocked

Block an IP:
  POST /block_ip
  {"ip": "192.168.1.100", "reason": "SQL Injection", "block_seconds": 3600}

Unblock an IP:
  POST /unblock_ip
  {"ip": "192.168.1.100"}

Check Your IP Status:
  GET /check-ip-status

Server Health:
  GET /check-health

Configuration:
  GET /api/config

================================================================================
                        LOGS & AUDITING
================================================================================

All attacks are logged with:
  - Timestamp
  - Source IP address
  - Attack type
  - Payload/Vector
  - Severity level
  - User-Agent
  - Request method
  - Endpoint accessed

View logs via:
  - Database tables in attack_logs.db
  - Real-time dashboard in Threat Attack app
  - JSON responses from /logs endpoint

================================================================================
                        TROUBLESHOOTING
================================================================================

IP keeps getting re-blocked:
  → Check attack patterns in database
  → May need to increase block duration
  → Monitor for repeated attacks from that IP

Website shows "Access Blocked" but shouldn't be:
  → Check /check-ip-status endpoint
  → Verify IP in blocked_ips table
  → Admin can manually unblock via /unblock_ip

Localhost always blocked:
  → Set DEVELOPMENT_MODE=True (default)
  → Restart backend server
  → Localhost (127.0.0.1) should be exempt

AI Model predictions seem wrong:
  → Check attack_dataset.csv for training data
  → May need to retrain model with new samples
  → Verify model files: attack_model.pkl, scaler.pkl

================================================================================
                        CONTACT & SUPPORT
================================================================================

For issues or questions about the attack detection system:
  Email: support@example.com
  Documentation: IP_BLOCKING_CONFIG.md

================================================================================
                        VERSION INFO
================================================================================

Attack Detection System v1.0
Last Updated: 2026-03-26
Compatible With: Python 3.8+, Flask 2.0+, React 18+

================================================================================
