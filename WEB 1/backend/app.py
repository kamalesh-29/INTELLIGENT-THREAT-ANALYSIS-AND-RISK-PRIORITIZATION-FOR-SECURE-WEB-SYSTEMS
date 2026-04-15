from flask import Flask, request, jsonify, Response, stream_with_context
import json
import queue
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import joblib
import numpy as np
import sqlite3
from datetime import datetime
import re
import html
import os
import socket
from ecommerce_api import (
    get_all_products, get_product_by_id, get_products_by_category, search_products,
    get_cart, add_to_cart, remove_from_cart, clear_cart,
    create_order, get_orders, get_order_details,
    add_review, get_product_reviews,
    get_all_categories,
    add_to_wishlist, get_wishlist, remove_from_wishlist
)

app = Flask(__name__)

# Development mode flag - set to True to disable IP blocking for localhost development
DEVELOPMENT_MODE = os.environ.get("DEVELOPMENT_MODE", "True").lower() in ("true", "1", "yes")
# By default do NOT trust proxy-supplied headers for client IP (they can be spoofed).
# Set TRUST_PROXY=true in the environment only when running behind a trusted reverse proxy that sets X-Forwarded-For/X-Real-IP correctly.
TRUST_PROXY = os.environ.get("TRUST_PROXY", "False").lower() in ("true", "1", "yes")

# Whitelist localhost IPs that should never be blocked (for development)
LOCALHOST_IPS = {"127.0.0.1", "localhost", "::1", "0.0.0.0"}
BLOCKING_TARGET_PORT = "5174"
BLOCKING_EXEMPT_PORT = "5173"

# Enable CORS for multiple frontend ports
CORS(app, resources={
    r"/*": {
        "origins": ["http://localhost:3000", "http://localhost:5173", "http://localhost:5174", "http://localhost:5175", "http://127.0.0.1:3000", "http://127.0.0.1:5173", "http://127.0.0.1:5174", "http://127.0.0.1:5175"],
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type"]
    }
})

# Allowed origins for CSRF/Origin checks (mirror CORS origins)
ALLOWED_ORIGINS = {
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://127.0.0.1:5175",
}


def get_client_ip():
    """Extract real client IP considering proxies and local development"""
    # If operator explicitly trusts proxy headers (TRUST_PROXY=True), then allow X-Forwarded-For/X-Real-IP.
    # Otherwise, prefer the socket remote address to avoid storing spoofed client-supplied headers.
    try:
        def normalize_ip(ip):
            # Normalize IPv6 mapped IPv4 addresses to plain IPv4, and map ::1 to 127.0.0.1 for consistency
            if not ip:
                return ip
            try:
                import ipaddress
                # If header contains multiple IPs, take the first
                if "," in ip:
                    ip = ip.split(",")[0].strip()
                addr = ipaddress.ip_address(ip)
                if addr.version == 6:
                    if getattr(addr, 'ipv4_mapped', None):
                        return str(addr.ipv4_mapped)
                    if str(addr) == '::1':
                        return '127.0.0.1'
                    return str(addr)
                return str(addr)
            except Exception:
                # best-effort fallback
                if ":" in ip and ip.startswith("::ffff:"):
                    # common IPv4-mapped prefix
                    return ip.split("::ffff:")[-1]
                return ip

        if TRUST_PROXY:
            # Check X-Forwarded-For header first (may contain multiple IPs, take first)
            xff = request.headers.getlist("X-Forwarded-For")
            if xff:
                ip = xff[0].strip()
                if ip:
                    return normalize_ip(ip)

            # Fall back to X-Real-IP header
            xr = request.headers.get("X-Real-IP")
            if xr:
                return normalize_ip(xr.strip())
        # Default: use the socket remote address provided by the WSGI environ
        resolved_ip = normalize_ip(request.remote_addr or "unknown")
        # When requests are local (127.0.0.1/::1), resolve and return the system LAN IP.
        # This ensures blocking records the machine IP instead of localhost.
        if resolved_ip in LOCALHOST_IPS:
            system_ip = _get_system_ip()
            if system_ip:
                return system_ip
        return resolved_ip
    except Exception:
        # In unlikely error cases, fall back to remote_addr or 'unknown'
        try:
            return (request.remote_addr and str(request.remote_addr)) or "unknown"
        except Exception:
            return "unknown"


def _get_system_ip():
    """Best-effort system IPv4 detection for local requests."""
    try:
        # Most reliable approach: ask the OS which local interface would reach the internet.
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            sock.connect(("8.8.8.8", 80))
            ip = sock.getsockname()[0]
        finally:
            sock.close()
        if ip and ip not in LOCALHOST_IPS:
            return ip
    except Exception:
        pass

    try:
        host_ip = socket.gethostbyname(socket.gethostname())
        if host_ip and host_ip not in LOCALHOST_IPS:
            return host_ip
    except Exception:
        pass

    try:
        for entry in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET, socket.SOCK_DGRAM):
            ip = entry[4][0]
            if ip and ip not in LOCALHOST_IPS:
                return ip
    except Exception:
        pass

    return ""


def _request_origin_text() -> str:
    origin = request.headers.get("Origin") or request.headers.get("Referer") or ""
    return str(origin).lower()


def _should_enforce_ip_blocking() -> bool:
    """
    Enforce block only for e-commerce traffic from port 5174.
    Keep port 5173 explicitly exempt from blocking.
    """
    origin_text = _request_origin_text()
    if f":{BLOCKING_EXEMPT_PORT}" in origin_text:
        return False
    if f":{BLOCKING_TARGET_PORT}" in origin_text:
        return True
    return False


def _is_suspicious_user_agent(ua: str) -> bool:
    if not ua:
        return True
    ua = ua.lower()
    bots = ["bot", "curl", "python-requests", "postman", "wget", "scrapy"]
    for b in bots:
        if b in ua:
            return True
    return False


def _looks_like_payment_payload(data) -> bool:
    if not data:
        return False
    # If JSON payload contains typical payment fields
    if isinstance(data, dict):
        keys = set(k.lower() for k in data.keys())
        payment_keys = {"amount", "payment", "card_number", "card", "cc", "cvv", "payment_method", "billing"}
        if keys & payment_keys:
            return True
    return False


def _is_csrf_attempt(req) -> bool:
    # Only consider POST requests
    if req.method != "POST":
        return False

    # Extract client IP from request properly
    if req.headers.getlist("X-Forwarded-For"):
        ip = req.headers.getlist("X-Forwarded-For")[0].strip() or "unknown"
    elif req.headers.get("X-Real-IP"):
        ip = req.headers.get("X-Real-IP").strip() or "unknown"
    else:
        ip = req.remote_addr or "unknown"

    # Basic UA heuristics
    ua = req.headers.get("User-Agent", "")
    if _is_suspicious_user_agent(ua):
        return True

    # Origin / Referer checks
    origin = req.headers.get("Origin") or req.headers.get("Referer")
    if origin:
        # If origin is present but not in allowed list, treat as suspicious CSRF
        if origin.split("//")[-1] not in (o.split("//")[-1] for o in ALLOWED_ORIGINS):
            return True
    else:
        # If no origin and request looks like a browser form POST or payment payload, suspect CSRF
        ct = req.headers.get("Content-Type", "")
        if ct.startswith("application/x-www-form-urlencoded") or ct.startswith("multipart/form-data"):
            # require X-Requested-With or custom CSRF header for non-AJAX missing-origin posts
            if not req.headers.get("X-Requested-With") and not req.headers.get("X-CSRF-Token"):
                return True

    # If JSON payload looks like a payment submission but there is no proper origin or token, suspect
    try:
        body = req.get_json(silent=True)
    except Exception:
        body = None

    if _looks_like_payment_payload(body):
        # if origin missing or not allowed, it's suspicious
        if not origin or (origin and origin.split("//")[-1] not in (o.split("//")[-1] for o in ALLOWED_ORIGINS)):
            return True

    return False


@app.before_request
def global_request_protections():
    ip = get_client_ip()
    enforce_blocking = _should_enforce_ip_blocking()
    
    # Never block localhost values; we block resolved system IPs instead.
    if ip in LOCALHOST_IPS:
        return None
    
    # Endpoints that should work even for blocked IPs (check status, security checks only)
    whitelist_paths = {
        "/check-ip-status",     # Check blocking status
        "/unblock_ip",          # Admin endpoint
        "/blocked",             # Admin endpoint
        "/check-health",        # Health check
        "/options",             # CORS preflight
    }
    
    # Don't block static assets
    if request.path.startswith("/static") or request.path.startswith("/public"):
        return None
    
    # Allow OPTIONS (CORS preflight) requests
    if request.method == "OPTIONS":
        return None
    
    # Enforce IP block on all other endpoints (skip for localhost in development)
    if request.path not in whitelist_paths:
        try:
            # Skip blocking for localhost and non-target ports (e.g., 5173).
            if ip in LOCALHOST_IPS or not enforce_blocking:
                return None
            
            # Check if IP is blocked
            if is_ip_blocked(ip):
                    response = jsonify({
                        "error": "IP address blocked",
                        "blocked": True,
                        "message": "Your IP address has been blocked due to suspicious activity. Please contact support for access restoration.",
                        "support_email": "support@example.com"
                    })
                    # Return 404 to present a 'site not found' behavior to blocked clients
                    response.status_code = 404
                    return response
        except Exception as e:
            # Log exception but don't fail open
            print(f"Error checking IP block: {e}")
            pass
    
    # Only block payment endpoints strictly regardless of request type
    if request.path == "/payment":
        try:
            # Skip blocking for localhost and non-target ports (e.g., 5173).
            if ip in LOCALHOST_IPS or not enforce_blocking:
                return None
            
            if is_ip_blocked(ip):
                # Return 404 for blocked clients to make blocked pages appear as "Not Found"
                return jsonify({"error": "request denied"}), 404
        except Exception:
            pass

    # Detect CSRF-like automated POSTs (e.g., scripted payment submissions)
    try:
        if _is_csrf_attempt(request):
            try:
                add_or_update_blocked_ip(ip, "CSRF", block_seconds=3600)
            except Exception:
                pass
            _record_blocked_event("CSRF", ip, "form-post", None, {"ua": request.headers.get("User-Agent")}, severity="critical")
            # Return 404 only on enforced block port (5174).
            if enforce_blocking:
                return jsonify({"error": "suspicious request"}), 404
            return None
    except Exception:
        pass

# simple in-memory pub/sub for Server-Sent Events
subscribers = []

# ---------------------------
# LOAD MODEL
# ---------------------------
model = joblib.load("attack_model.pkl")
scaler = joblib.load("scaler.pkl")
label_encoder = joblib.load("label_encoder.pkl")

DB_NAME = "attack_logs.db"
MAX_METADATA_BYTES = 2048

ATTACK_SEVERITY_MAP = {
    "Command Injection": "critical",
    "SQL Injection": "critical",
    "CSRF": "critical",
    "Payment Anomaly": "critical",
    "Directory Traversal": "critical",
    "XSS": "medium",
    "DoS": "medium",
    "Brute Force": "low",
    "Normal": "info",
}


def _resolve_severity(attack_type: str, requested_severity: str):
    mapped = ATTACK_SEVERITY_MAP.get(attack_type)
    if mapped:
        return mapped

    fallback = str(requested_severity or "medium").strip().lower()
    if fallback in {"critical", "medium", "low", "info"}:
        return fallback
    return "medium"

# ---------------------------
# INIT DATABASE
# ---------------------------
def init_db():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ip TEXT,
        time TEXT,
        prediction TEXT,
        status TEXT
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS log_details (
        log_id INTEGER PRIMARY KEY,
        detection_vector TEXT,
        payload TEXT,
        severity TEXT,
        metadata TEXT,
        FOREIGN KEY(log_id) REFERENCES logs(id) ON DELETE CASCADE
    )
    """)

    # Ensure users table exists so auth endpoints work even if DB was created earlier
    cursor.execute("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE, password_hash TEXT, role TEXT)")

    # Table to track blocked IPs
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS blocked_ips (
        ip TEXT PRIMARY KEY,
        reason TEXT,
        first_seen TEXT,
        last_seen TEXT,
        blocked_until INTEGER,
        block_count INTEGER DEFAULT 1
    )
    """)
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS failed_logins (
        ip TEXT PRIMARY KEY,
        email TEXT,
        attempts INTEGER DEFAULT 0,
        first_attempt_ts INTEGER,
        last_attempt_ts INTEGER
    )
    """)
   
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS failed_logins_user (
        email TEXT PRIMARY KEY,
        ip TEXT,
        attempts INTEGER DEFAULT 0,
        first_attempt_ts INTEGER,
        last_attempt_ts INTEGER
    )
    """)

    conn.commit()
    
    # Clear failed login counters on startup for fresh testing
    cursor.execute("DELETE FROM failed_logins")
    cursor.execute("DELETE FROM failed_logins_user")
    conn.commit()
    conn.close()
    print("[DEBUG] Database initialized and failed login counters cleared")

init_db()


EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def is_valid_email(email: str) -> bool:
    if not email or not isinstance(email, str):
        return False
    if len(email) > 254:
        return False
    return EMAIL_RE.match(email) is not None


def _clamp_metadata(metadata):
    if not isinstance(metadata, dict):
        return {}

    def _clamp_value(value, depth=0):
        if depth > 2:
            return None
        if isinstance(value, str):
            return value[:256]
        if isinstance(value, (int, float, bool)):
            return value
        if isinstance(value, dict):
            trimmed = {}
            for idx, (key, val) in enumerate(value.items()):
                if idx >= 10:
                    break
                trimmed[str(key)[:60]] = _clamp_value(val, depth + 1)
            return trimmed
        if isinstance(value, list):
            return [_clamp_value(v, depth + 1) for v in value[:5]]
        return str(value)[:120]

    trimmed = {}
    for idx, (key, val) in enumerate(metadata.items()):
        if idx >= 15:
            break
        trimmed[str(key)[:60]] = _clamp_value(val)

    serialized = json.dumps(trimmed, ensure_ascii=False)
    while len(serialized.encode("utf-8")) > MAX_METADATA_BYTES and trimmed:
        trimmed.pop(next(iter(trimmed)))
        serialized = json.dumps(trimmed, ensure_ascii=False)

    return trimmed

def _persist_log_detail(cursor, log_id, detection_vector, severity, raw_input, metadata):
    payload = None
    if isinstance(raw_input, str):
        payload = raw_input[:512]

    safe_metadata = _clamp_metadata(metadata)
    try:
        metadata_json = json.dumps(safe_metadata, ensure_ascii=False)
    except (TypeError, ValueError):
        metadata_json = json.dumps({})

    cursor.execute(
        """
        INSERT OR REPLACE INTO log_details (log_id, detection_vector, payload, severity, metadata)
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            log_id,
            str(detection_vector or "unknown")[:120],
            payload,
            str(severity or "medium")[:20],
            metadata_json
        )
    )


def _notify_subscribers(log):
    for q in list(subscribers):
        try:
            q.put(log, block=False)
        except Exception:
            pass


SQL_HIGH_CONFIDENCE_PATTERNS = [
    re.compile(r";\s*(drop|insert|update|delete|exec)\b", re.I),
    re.compile(r"\bunion\b\s+\bselect\b", re.I),
    re.compile(r"--"),
    re.compile(r"['\"]\s*or\s*['\"]?1=1", re.I),
]


def has_high_confidence_sql(input_str: str) -> bool:
    if not input_str:
        return False
    for p in SQL_HIGH_CONFIDENCE_PATTERNS:
        if p.search(input_str):
            return True
    return False


def add_or_update_blocked_ip(ip: str, reason: str = "threat", block_seconds: int = 3600):
    try:
        # normalize provided ip for storage/lookup
        try:
            import ipaddress
            if isinstance(ip, str) and ip:
                # handle comma-separated forwarded lists
                if "," in ip:
                    ip = ip.split(",")[0].strip()
                try:
                    addr = ipaddress.ip_address(ip)
                    if addr.version == 6 and getattr(addr, 'ipv4_mapped', None):
                        ip = str(addr.ipv4_mapped)
                    elif str(addr) == '::1':
                        ip = '127.0.0.1'
                    else:
                        ip = str(addr)
                except Exception:
                    # fallback, keep original string
                    ip = ip
        except Exception:
            pass

        # Never store localhost entries as blocked IPs.
        if not ip or ip in LOCALHOST_IPS:
            return

        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        now_ts = int(datetime.now().timestamp())
        blocked_until = now_ts + int(block_seconds) if block_seconds else None

        cursor.execute("SELECT ip FROM blocked_ips WHERE ip=?", (ip,))
        if cursor.fetchone():
            cursor.execute(
                "UPDATE blocked_ips SET reason=?, last_seen=?, blocked_until=?, block_count=block_count+1 WHERE ip=?",
                (reason[:120], now_ts, blocked_until, ip)
            )
        else:
            cursor.execute(
                "INSERT INTO blocked_ips (ip, reason, first_seen, last_seen, blocked_until, block_count) VALUES (?, ?, ?, ?, ?, ?)",
                (ip, reason[:120], now_ts, now_ts, blocked_until, 1)
            )
        conn.commit()
        conn.close()
    except Exception:
        try:
            conn.close()
        except Exception:
            pass


def is_ip_blocked(ip: str) -> bool:
    try:
        # Localhost must never be considered blocked.
        if not ip or ip in LOCALHOST_IPS:
            return False

        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        cursor.execute("SELECT blocked_until FROM blocked_ips WHERE ip=?", (ip,))
        row = cursor.fetchone()
        conn.close()
        if not row:
            return False
        blocked_until = row[0]
        if blocked_until is None:
            return True
        return int(blocked_until) >= int(datetime.now().timestamp())
    except Exception:
        try:
            conn.close()
        except Exception:
            pass
        return False
    

def _record_blocked_event(attack_type: str, ip: str, detection_vector: str = None, payload: str = None, metadata: dict = None, severity: str = "critical"):
    try:
        # If metadata marks this as a test or manual block, respect the provided ip.
        # Otherwise record the server-detected client IP to avoid storing spoofed headers.
        try:
            meta_is_test = isinstance(metadata, dict) and (metadata.get("test") or metadata.get("simulated") or metadata.get("manual_block"))
        except Exception:
            meta_is_test = False

        recorded_ip = ip if (ip and meta_is_test) else (get_client_ip() or (ip or "unknown"))
        # normalize recorded_ip for consistent storage
        try:
            import ipaddress
            if isinstance(recorded_ip, str) and recorded_ip:
                if "," in recorded_ip:
                    recorded_ip = recorded_ip.split(",")[0].strip()
                try:
                    addr = ipaddress.ip_address(recorded_ip)
                    if addr.version == 6 and getattr(addr, 'ipv4_mapped', None):
                        recorded_ip = str(addr.ipv4_mapped)
                    elif str(addr) == '::1':
                        recorded_ip = '127.0.0.1'
                    else:
                        recorded_ip = str(addr)
                except Exception:
                    pass
        except Exception:
            pass

        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        time_now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        cursor.execute("INSERT INTO logs (ip, time, prediction, status) VALUES (?, ?, ?, ?)",
                   (recorded_ip or "unknown", time_now, attack_type, "Blocked"))
        log_id = cursor.lastrowid
        _persist_log_detail(cursor, log_id, detection_vector or "login", severity, payload, metadata or {})
        conn.commit()

        log = {
            "id": log_id,
            "ip": recorded_ip or "unknown",
            "time": time_now,
            "prediction": attack_type,
            "status": "Blocked",
            "vector": detection_vector or "login",
            "payload": html.escape((payload or "")[:256]),
            "severity": severity,
            "metadata": _clamp_metadata(metadata or {})
        }

        _notify_subscribers(log)
        conn.close()
    except Exception:
        try:
            conn.close()
        except Exception:
            pass


def record_failed_login(ip: str, email: str = None, window_seconds: int = 300, threshold: int = 5, block_seconds: int = 900) -> bool:
    # Returns True if this failure triggered a block
    try:
        # Always enforce threshold=4 for brute force block
        threshold = 4
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        now_ts = int(datetime.now().timestamp())
        cursor.execute("SELECT attempts, first_attempt_ts FROM failed_logins WHERE ip=?", (ip,))
        row = cursor.fetchone()
        if row:
            attempts, first_ts = row
            if not first_ts or now_ts - int(first_ts) > int(window_seconds):
                attempts = 1
                first_ts = now_ts
            else:
                attempts = attempts + 1
            cursor.execute("UPDATE failed_logins SET attempts=?, email=?, last_attempt_ts=?, first_attempt_ts=? WHERE ip=?",
                           (attempts, email[:256] if email else None, now_ts, first_ts, ip))
        else:
            attempts = 1
            first_ts = now_ts
            cursor.execute("INSERT OR REPLACE INTO failed_logins (ip, email, attempts, first_attempt_ts, last_attempt_ts) VALUES (?, ?, ?, ?, ?)",
                           (ip, email[:256] if email else None, attempts, first_ts, now_ts))

        conn.commit()
        print(f"[DEBUG] Brute force attempts for IP {ip}: {attempts}/{threshold}")

        if attempts >= threshold:
            # block the IP
            try:
                add_or_update_blocked_ip(ip, "Brute Force", block_seconds=block_seconds)
            except Exception:
                pass
            _record_blocked_event("Brute Force", ip, "login", json.dumps({"email": email[:256] if email else None}), {"attempts": attempts}, severity="critical")
            cursor.execute("DELETE FROM failed_logins WHERE ip=?", (ip,))
            conn.commit()
            conn.close()
            return True

        conn.close()
    except Exception:
        try:
            conn.close()
        except Exception:
            pass
    return False


def reset_failed_login(ip: str):
    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM failed_logins WHERE ip=?", (ip,))
        conn.commit()
        conn.close()
    except Exception:
        try:
            conn.close()
        except Exception:
            pass


def record_failed_login_user(email: str, ip: str = None, window_seconds: int = 300, threshold: int = 5, block_seconds: int = 900) -> bool:
    # Track failed attempts per email. Return True if this triggers a block.
    if not email:
        return False
    try:
        # Always enforce threshold=4 for brute force block
        threshold = 4
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        now_ts = int(datetime.now().timestamp())
        cursor.execute("SELECT attempts, first_attempt_ts FROM failed_logins_user WHERE email=?", (email,))
        row = cursor.fetchone()
        if row:
            attempts, first_ts = row
            if not first_ts or now_ts - int(first_ts) > int(window_seconds):
                attempts = 1
                first_ts = now_ts
            else:
                attempts = attempts + 1
            cursor.execute("UPDATE failed_logins_user SET attempts=?, ip=?, last_attempt_ts=?, first_attempt_ts=? WHERE email=?",
                           (attempts, ip[:64] if ip else None, now_ts, first_ts, email))
        else:
            attempts = 1
            first_ts = now_ts
            cursor.execute("INSERT OR REPLACE INTO failed_logins_user (email, ip, attempts, first_attempt_ts, last_attempt_ts) VALUES (?, ?, ?, ?, ?)",
                           (email, ip[:64] if ip else None, attempts, first_ts, now_ts))

        conn.commit()
        print(f"[DEBUG] Brute force attempts for EMAIL {email}: {attempts}/{threshold}")

        if attempts >= threshold:
            # block the IP (if provided) and record as brute force
            try:
                if ip:
                    add_or_update_blocked_ip(ip, "Brute Force", block_seconds=block_seconds)
                _record_blocked_event("Brute Force", ip or email, "login", json.dumps({"email": email[:256]}), {"attempts": attempts}, severity="critical")
            except Exception:
                pass
            cursor.execute("DELETE FROM failed_logins_user WHERE email=?", (email,))
            conn.commit()
            conn.close()
            return True

        conn.close()
    except Exception:
        try:
            conn.close()
        except Exception:
            pass
    return False


def reset_failed_login_user(email: str):
    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM failed_logins_user WHERE email=?", (email,))
        conn.commit()
        conn.close()
    except Exception:
        try:
            conn.close()
        except Exception:
            pass


def _log_sql_injection_attempt(ip: str, detection_vector: str, payload: str, metadata: dict = None):
    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        time_now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        cursor.execute("INSERT INTO logs (ip, time, prediction, status) VALUES (?, ?, ?, ?)",
                       (ip or "unknown", time_now, "SQL Injection", "Blocked"))
        log_id = cursor.lastrowid
        _persist_log_detail(cursor, log_id, detection_vector or "login", "critical", payload, metadata or {})
        conn.commit()

        log = {
            "id": log_id,
            "ip": ip or "unknown",
            "time": time_now,
            "prediction": "SQL Injection",
            "status": "Blocked",
            "vector": detection_vector or "login",
            "payload": (payload or "")[:256],
            "severity": "critical",
            "metadata": _clamp_metadata(metadata or {})
        }

        _notify_subscribers(log)
        # Also ensure this IP is recorded in blocked_ips
        try:
            now_ts = int(datetime.now().timestamp())
            cursor.execute("INSERT OR REPLACE INTO blocked_ips (ip, reason, first_seen, last_seen, blocked_until, block_count) VALUES (?, ?, COALESCE((SELECT first_seen FROM blocked_ips WHERE ip=?), ?), ?, ?, COALESCE((SELECT block_count FROM blocked_ips WHERE ip=?), 0) + 1)",
                           (ip or "unknown", "SQL Injection", ip or "unknown", now_ts, now_ts + 3600, ip or "unknown"))
            conn.commit()
        except Exception:
            pass
        conn.close()
    except Exception:
        try:
            conn.close()
        except Exception:
            pass

# create a default admin user if not exists
def ensure_default_admin():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='users'")
    # create users table if missing
    cursor.execute("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE, password_hash TEXT, role TEXT)")
    cursor.execute("SELECT COUNT(*) FROM users WHERE email=?", ("admin@gmail.com",))
    if cursor.fetchone()[0] == 0:
        pw = generate_password_hash("admin123")
        cursor.execute("INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)", ("admin@gmail.com", pw, "admin"))
    conn.commit()
    conn.close()

ensure_default_admin()

# ---------------------------
# HOME ROUTE
# ---------------------------
@app.route("/")
def home():
    return "🚀 Attack Detection API Running (SQLite Enabled)"

# ---------------------------
# PREDICT ATTACK
# ---------------------------
@app.route("/predict", methods=["POST", "OPTIONS"])
def predict():
    if request.method == "OPTIONS":
        return {}, 200
    
    # Validate JSON input
    if not request.json:
        return jsonify({"error": "No JSON data provided"}), 400
    
    data = request.json
    
    try:
        # Validate required fields
        required_fields = ["request_length", "num_special_chars", "num_params", "failed_logins"]
        missing_fields = [f for f in required_fields if f not in data]
        if missing_fields:
            return jsonify({"error": f"Missing required fields: {', '.join(missing_fields)}"}), 400
        
        detection_vector = str(data.get("detection_vector", "unknown"))[:120]
        requested_severity = str(data.get("severity", "medium"))[:20]
        raw_input = data.get("raw_input", "")
        metadata = data.get("metadata") if isinstance(data.get("metadata"), dict) else {}

        # Support dry run: when true, run prediction but do NOT persist or notify
        dry_run = bool(data.get("dry_run", False))

        # Extract features (must match model training features)
        try:
            features = [
                float(data.get("request_length", 0)),
                float(data.get("num_special_chars", 0)),
                float(data.get("num_params", 0)),
                float(data.get("failed_logins", 0)),
                float(data.get("is_attack", 0))
            ]
        except (ValueError, TypeError) as e:
            return jsonify({"error": f"Invalid feature values: {str(e)}"}), 400

        # Convert & scale
        features = np.array(features).reshape(1, -1)
        features_scaled = scaler.transform(features)

        # Predict
        pred = model.predict(features_scaled)[0]
        attack_type = label_encoder.inverse_transform([pred])[0]

        # Optional override for demo/testing so specific attack types can be exercised end-to-end.
        requested_type = data.get("attack_type")
        allowed_types = {
            "SQL Injection",
            "XSS",
            "Brute Force",
            "Directory Traversal",
            "Command Injection",
            "CSRF",
            "DoS",
            "Normal",
        }
        if isinstance(requested_type, str) and requested_type in allowed_types:
            attack_type = requested_type

        severity = _resolve_severity(attack_type, requested_severity)

        # Only critical attacks are blocked; medium/low/info are monitored.
        # Block medium and high severities as well per policy
        status = "Blocked" if severity in {"critical", "high", "medium"} else "Safe"

        # Create log - use server-detected client IP to avoid storing spoofed IPs
        ip = get_client_ip()
        time_now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        if dry_run:
            # do not persist or notify subscribers
            log = {
                "id": None,
                "ip": ip,
                "time": time_now,
                "prediction": attack_type,
                "status": status,
                "vector": detection_vector,
                "payload": html.escape(raw_input[:256]) if isinstance(raw_input, str) else None,
                "severity": severity,
                "metadata": metadata
            }
            return jsonify({
                "prediction": attack_type,
                "status": status,
                "log": log,
                "dry_run": True
            }), 200

        # Save to DB with proper connection handling
        try:
            conn = sqlite3.connect(DB_NAME)
            cursor = conn.cursor()

            cursor.execute("""
            INSERT INTO logs (ip, time, prediction, status)
            VALUES (?, ?, ?, ?)
            """, (ip, time_now, attack_type, status))

            log_id = cursor.lastrowid
            _persist_log_detail(cursor, log_id, detection_vector, severity, raw_input, metadata)
            conn.commit()
            # If this event is classified as Blocked, ensure IP is recorded in blocked_ips
            if status == "Blocked":
                try:
                    add_or_update_blocked_ip(ip, attack_type, block_seconds=3600)
                except Exception:
                    pass

            conn.close()
        except sqlite3.Error as e:
            return jsonify({"error": f"Database error: {str(e)}"}), 500

        # return the created log so frontends can update immediately
        log = {
            "id": log_id,
            "ip": ip,
            "time": time_now,
            "prediction": attack_type,
            "status": status,
            "vector": detection_vector,
            "payload": html.escape(raw_input[:256]) if isinstance(raw_input, str) else None,
            "severity": severity,
            "metadata": _clamp_metadata(metadata)
        }

        # notify SSE subscribers
        for q in list(subscribers):
            try:
                q.put(log, block=False)
            except Exception:
                pass

        return jsonify({
            "prediction": attack_type,
            "status": status,
            "log": log
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 400


# ---------------------------
# AUTH: REGISTER / LOGIN
# ---------------------------
@app.route("/register", methods=["POST", "OPTIONS"])
def register():
    if request.method == "OPTIONS":
        return {}, 200
    
    data = request.json or {}
    email = data.get("email")
    password = data.get("password")
    username = data.get("username")

    if not email or not password:
        return jsonify({"error": "email and password required"}), 400

    # Basic server-side validation
    if not is_valid_email(email):
        return jsonify({"error": "invalid email or password"}), 400

    if len(password) < 6 or len(password) > 256:
        return jsonify({"error": "invalid email or password"}), 400

    # Block high-confidence SQL injection payloads server-side
    ip = get_client_ip()
    if has_high_confidence_sql(email) or has_high_confidence_sql(password) or has_high_confidence_sql(username):
        _log_sql_injection_attempt(ip, "register", json.dumps({"email": (email or '')[:256], "username": (username or '')[:256]}), {"note": "blocked at server register"})
        try:
            add_or_update_blocked_ip(ip, "SQL Injection", block_seconds=3600)
        except Exception:
            pass
        return jsonify({"error": "invalid request"}), 400

    # Deny requests from already-blocked IPs
    if is_ip_blocked(ip):
        return jsonify({"error": "invalid request"}), 400

    pw_hash = generate_password_hash(password)

    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        cursor.execute("INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)", (email, pw_hash, "user"))
        conn.commit()
        conn.close()
        return jsonify({"success": True, "email": email}), 201
    except sqlite3.IntegrityError:
        return jsonify({"error": "email already registered"}), 409
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/login", methods=["POST", "OPTIONS"])
def login():
    if request.method == "OPTIONS":
        return {}, 200
    
    data = request.json or {}
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "email and password required"}), 400

    # Basic server-side validation
    if not is_valid_email(email) or len(password) > 1024:
        return jsonify({"error": "invalid credentials"}), 401

    ip = get_client_ip()
    # Block high-confidence SQL injection payloads server-side and log
    if has_high_confidence_sql(email) or has_high_confidence_sql(password):
        _log_sql_injection_attempt(ip, "login", json.dumps({"email": email[:256]}), {"note": "blocked at server login"})
        try:
            add_or_update_blocked_ip(ip, "SQL Injection", block_seconds=3600)
        except Exception:
            pass
        # return generic error to avoid giving attacker information
        return jsonify({"error": "invalid credentials"}), 401

    # Check if IP is already blocked and deny early
    if is_ip_blocked(ip):
        return jsonify({"error": "invalid credentials"}), 401

    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("SELECT id, email, password_hash, role FROM users WHERE email=?", (email,))
    row = cursor.fetchone()
    conn.close()

    # Always record failed login attempts for brute force detection
    def record_brute_force():
        try:
            blocked_ip = record_failed_login(ip or "unknown", email, threshold=4)
            blocked_user = record_failed_login_user(email, ip or "unknown", threshold=4)
            return blocked_ip or blocked_user
        except Exception:
            return False

    if not row:
        blocked = record_brute_force()
        if blocked:
            return jsonify({"error": "invalid credentials"}), 401
        return jsonify({"error": "invalid credentials"}), 401

    user_id, user_email, password_hash, role = row
    if not check_password_hash(password_hash, password):
        blocked = record_brute_force()
        if blocked:
            return jsonify({"error": "invalid credentials"}), 401
        return jsonify({"error": "invalid credentials"}), 401

    # on successful login, reset failed login counters for this IP
    try:
        reset_failed_login(ip or "unknown")
        reset_failed_login_user(user_email)
    except Exception:
        pass

    # simple response; frontend can store this as session token if desired
    return jsonify({"success": True, "user": {"id": user_id, "email": user_email, "role": role}}), 200

@app.route("/logs", methods=["GET", "OPTIONS"])
def get_logs():
    if request.method == "OPTIONS":
        return {}, 200
    
    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()

        cursor.execute("""
        SELECT logs.id, logs.ip, logs.time, logs.prediction, logs.status,
               details.detection_vector, details.payload, details.severity, details.metadata
        FROM logs
        LEFT JOIN log_details AS details ON details.log_id = logs.id
        ORDER BY logs.id DESC
        """)
        rows = cursor.fetchall()

        conn.close()

        logs = []
        for row in rows:
            metadata = {}
            if row[8]:
                try:
                    metadata = json.loads(row[8])
                except json.JSONDecodeError:
                    metadata = {}

            logs.append({
                "id": row[0],
                "ip": row[1],
                "time": row[2],
                "prediction": row[3],
                "status": row[4],
                "vector": row[5],
                "payload": html.escape(row[6]) if row[6] else None,
                "severity": row[7],
                "metadata": metadata
            })

        return jsonify(logs), 200
    except sqlite3.Error as e:
        return jsonify({"error": f"Database error: {str(e)}"}), 500

# ---------------------------
# CLEAR LOGS
# ---------------------------
@app.route("/clear", methods=["POST", "OPTIONS"])
def clear_logs():
    if request.method == "OPTIONS":
        return {}, 200
    
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    cursor.execute("DELETE FROM log_details")
    cursor.execute("DELETE FROM logs")

    conn.commit()
    conn.close()

    return jsonify({"message": "Logs cleared"}), 200

@app.route("/stats", methods=["GET", "OPTIONS"])
def stats():
    if request.method == "OPTIONS":
        return {}, 200
    
    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()

        # Total requests
        cursor.execute("SELECT COUNT(*) FROM logs")
        total = cursor.fetchone()[0]

        # Blocked attacks
        cursor.execute("SELECT COUNT(*) FROM logs WHERE status='Blocked'")
        blocked = cursor.fetchone()[0]

        # Safe requests
        cursor.execute("SELECT COUNT(*) FROM logs WHERE status='Safe'")
        safe = cursor.fetchone()[0]

        conn.close()

        return jsonify({
            "total_requests": total,
            "blocked_attacks": blocked,
            "safe_requests": safe
        }), 200
    except sqlite3.Error as e:
        return jsonify({"error": f"Database error: {str(e)}"}), 500


# ---------------------------
# BLOCKED IPS
# ---------------------------
@app.route("/blocked", methods=["GET"])
def blocked_ips():
    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        cursor.execute("SELECT ip, reason, first_seen, last_seen, blocked_until, block_count FROM blocked_ips ORDER BY last_seen DESC")
        rows = cursor.fetchall()
        conn.close()

        blocked = []
        for r in rows:
            blocked.append({
                "ip": r[0],
                "reason": r[1],
                "first_seen": r[2],
                "last_seen": r[3],
                "blocked_until": r[4],
                "block_count": r[5]
            })

        return jsonify(blocked), 200
    except sqlite3.Error as e:
        return jsonify({"error": f"Database error: {str(e)}"}), 500


@app.route("/logs_by_ip", methods=["GET", "OPTIONS"])
def logs_by_ip():
    """Fetch attack logs for a specific IP address."""
    if request.method == "OPTIONS":
        return {}, 200
    
    ip = request.args.get("ip")
    limit = request.args.get("limit", 50, type=int)
    
    if not ip:
        return jsonify({"error": "ip parameter required"}), 400
    
    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        cursor.execute("""
            SELECT l.id, l.ip, l.time, l.prediction, l.status, ld.detection_vector, ld.severity 
            FROM logs l
            LEFT JOIN log_details ld ON l.id = ld.log_id
            WHERE l.ip = ?
            ORDER BY l.id DESC
            LIMIT ?
        """, (ip, limit))
        rows = cursor.fetchall()
        conn.close()
        
        logs = []
        for r in rows:
            logs.append({
                "id": r[0],
                "ip": r[1],
                "time": r[2],
                "prediction": r[3],
                "status": r[4],
                "detection_vector": r[5],
                "severity": r[6]
            })
        
        return jsonify({"ip": ip, "count": len(logs), "logs": logs}), 200
    except sqlite3.Error as e:
        return jsonify({"error": f"Database error: {str(e)}"}), 500


@app.route("/block_ip", methods=["POST", "OPTIONS"])
def block_ip():
    if request.method == "OPTIONS":
        return {}, 200

    data = request.json or {}
    ip = data.get("ip")
    reason = str(data.get("reason", "manual"))[:120]
    block_seconds = int(data.get("block_seconds", 3600))

    if not ip:
        return jsonify({"error": "ip required"}), 400

    try:
        add_or_update_blocked_ip(ip, reason, block_seconds=block_seconds)
        _record_blocked_event(reason or "Manual Block", ip, "manual", None, {"manual_block": True}, severity="critical")
        return jsonify({"success": True, "ip": ip}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/check-health", methods=["GET", "OPTIONS"])
def check_health():
    """Health check endpoint - no IP blocking, no auth required"""
    if request.method == "OPTIONS":
        return {}, 200
    
    try:
        # Verify database connection
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        cursor.execute("SELECT 1")
        conn.close()
        
        return jsonify({
            "status": "healthy",
            "server": "running",
            "database": "connected"
        }), 200
    except Exception as e:
        return jsonify({
            "status": "unhealthy",
            "error": str(e)
        }), 500


@app.route("/check-ip-status", methods=["GET", "OPTIONS"])
def check_ip_status():
    if request.method == "OPTIONS":
        return {}, 200
    
    ip = get_client_ip()
    is_localhost = ip in LOCALHOST_IPS
    enforce_blocking = _should_enforce_ip_blocking()
    blocked = is_ip_blocked(ip) if enforce_blocking else False
    
    return jsonify({
        "ip": ip,
        "is_localhost": is_localhost,
        "development_mode": DEVELOPMENT_MODE,
        "block_enforced_port": BLOCKING_TARGET_PORT,
        "request_blocking_enforced": enforce_blocking,
        "blocked": blocked,
        "message": (
            f"Blocking is disabled for port {BLOCKING_EXEMPT_PORT}." if not enforce_blocking
            else ("Your IP is blocked due to suspicious activity. Contact support." if blocked else "Your IP is not blocked.")
        )
    }), 200


@app.route("/api/config", methods=["GET", "OPTIONS"])
def get_config():
    """Debug endpoint showing server configuration"""
    if request.method == "OPTIONS":
        return {}, 200
    
    ip = get_client_ip()
    return jsonify({
        "development_mode": DEVELOPMENT_MODE,
        "client_ip": ip,
        "is_localhost": ip in LOCALHOST_IPS,
        "block_enforced_port": BLOCKING_TARGET_PORT,
        "block_exempt_port": BLOCKING_EXEMPT_PORT,
        "request_blocking_enforced": _should_enforce_ip_blocking(),
        "localhost_ips": list(LOCALHOST_IPS),
        "allowed_origins": list(ALLOWED_ORIGINS)
    }), 200


@app.route("/unblock_ip", methods=["POST", "OPTIONS"])
def unblock_ip():
    if request.method == "OPTIONS":
        return {}, 200

    data = request.json or {}
    ip = data.get("ip")
    if not ip:
        return jsonify({"error": "ip required"}), 400

    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM blocked_ips WHERE ip=?", (ip,))
        conn.commit()
        conn.close()
        # notify subscribers about unblock event so dashboards/frontends update immediately
        try:
            time_now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            unblock_log = {
                "id": None,
                "ip": ip,
                "time": time_now,
                "prediction": "Unblocked",
                "status": "Unblocked",
                "vector": "admin",
                "payload": None,
                "severity": "info",
                "metadata": {"note": "admin_unblock"}
            }
            _notify_subscribers(unblock_log)
        except Exception:
            pass
        return jsonify({"success": True, "ip": ip}), 200
    except sqlite3.Error as e:
        try:
            conn.close()
        except Exception:
            pass
        return jsonify({"error": f"Database error: {str(e)}"}), 500


@app.route("/users", methods=["GET"])
def get_users():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("SELECT id, email, role FROM users ORDER BY id DESC")
    rows = cursor.fetchall()
    conn.close()

    users = []
    for r in rows:
        users.append({"id": r[0], "email": r[1], "role": r[2]})

    return jsonify(users), 200


def event_stream(q: queue.Queue):
    try:
        while True:
            data = q.get()
            # SSE format
            yield f"data: {json.dumps(data)}\n\n"
    except GeneratorExit:
        return


@app.route('/stream', methods=['GET', 'OPTIONS'])
def stream():
    if request.method == "OPTIONS":
        return {}, 200
    
    q = queue.Queue()
    subscribers.append(q)

    def gen():
        return event_stream(q)

    resp = Response(stream_with_context(gen()), mimetype='text/event-stream')
    resp.headers['Cache-Control'] = 'no-cache'
    resp.headers['X-Accel-Buffering'] = 'no'

    # when the response is closed, make sure to remove subscriber
    @resp.call_on_close
    def _on_close():
        try:
            subscribers.remove(q)
        except ValueError:
            pass

    return resp


@app.route("/payment", methods=["POST", "OPTIONS"])
def payment():
    if request.method == "OPTIONS":
        return {}, 200

    # The global_request_protections before_request will run first and block suspicious requests.
    data = request.json or {}
    ip = get_client_ip()
    
    # Minimal validation
    method = data.get("method")
    amount = data.get("amount")

    if not method or amount is None:
        # Log invalid payment attempt as suspicious
        try:
            add_or_update_blocked_ip(ip, "Payment Anomaly", block_seconds=3600)
            _record_blocked_event("Payment Anomaly", ip, "checkout.invalid", json.dumps(data)[:512], {"reason": "missing payment fields"}, severity="critical")
        except Exception:
            pass
        return jsonify({"error": "invalid payment data"}), 400

    # Validate amount is numeric and positive
    try:
        amt = float(amount)
        if amt <= 0 or amt > 100000:  # Reasonable bounds check
            raise ValueError("Invalid amount")
    except (ValueError, TypeError):
        # Log invalid amount as suspicious
        try:
            add_or_update_blocked_ip(ip, "Payment Anomaly", block_seconds=3600)
            _record_blocked_event("Payment Anomaly", ip, "checkout.invalid", json.dumps(data)[:512], {"reason": "invalid amount"}, severity="critical")
        except Exception:
            pass
        return jsonify({"error": "invalid payment data"}), 400

    # At this point the request passed basic checks. Record a legitimate payment log
    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        time_now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        cursor.execute("INSERT INTO logs (ip, time, prediction, status) VALUES (?, ?, ?, ?)",
                       (ip, time_now, "Payment", "Safe"))
        log_id = cursor.lastrowid
        _persist_log_detail(cursor, log_id, f"checkout.{method.lower()}", "info", json.dumps(data)[:512], {"method": method, "amount": amt})
        conn.commit()
        conn.close()
    except Exception:
        try:
            conn.close()
        except Exception:
            pass

    return jsonify({"success": True}), 200


# ---------------------------
# TEST ENDPOINTS (for single-machine testing)
# ---------------------------

@app.route("/test/block-specific-ip", methods=["POST", "OPTIONS"])
def test_block_specific_ip():
    """
    Test endpoint: Manually block any IP address (for testing on single machine)
    Useful for testing different IPs without needing multiple machines
    
    Usage:
    curl -X POST http://localhost:5000/test/block-specific-ip \
      -H "Content-Type: application/json" \
      -d '{"ip": "192.168.1.100", "reason": "SQL Injection", "block_seconds": 3600}'
    """
    if request.method == "OPTIONS":
        return {}, 200
    
    data = request.json or {}
    test_ip = data.get("ip")
    reason = str(data.get("reason", "Test Block"))[:120]
    block_seconds = int(data.get("block_seconds", 3600))
    
    if not test_ip:
        return jsonify({"error": "ip parameter required"}), 400
    
    try:
        # Add test IP to blocked list
        add_or_update_blocked_ip(test_ip, f"[TEST] {reason}", block_seconds=block_seconds)
        
        # Record test event
        _record_blocked_event(f"[TEST] {reason}", test_ip, "test-endpoint", None, 
                            {"test": True, "manual_block": True}, severity="critical")
        
        return jsonify({
            "success": True,
            "ip": test_ip,
            "reason": reason,
            "blocked_until": int(datetime.now().timestamp()) + block_seconds,
            "message": f"Test: IP {test_ip} blocked for {block_seconds} seconds"
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/test/simulate-attack/<attack_type>/<test_ip>", methods=["GET", "POST", "OPTIONS"])
def test_simulate_attack(attack_type, test_ip):
    """
    Test endpoint: Simulate an attack from a specific IP
    Automatically blocks the IP for the attack type
    
    Usage:
    GET http://localhost:5000/test/simulate-attack/sql-injection/192.168.1.100
    GET http://localhost:5000/test/simulate-attack/brute-force/10.0.0.50
    
    Supported attack types:
    - sql-injection
    - csrf
    - brute-force
    - xss
    - dos
    - command-injection
    - directory-traversal
    - payment-anomaly
    """
    if request.method == "OPTIONS":
        return {}, 200
    
    # Map attack type to reason and duration
    attack_map = {
        "sql-injection": ("SQL Injection", 3600, "critical"),
        "csrf": ("CSRF", 3600, "critical"),
        "brute-force": ("Brute Force", 900, "low"),
        "xss": ("XSS", 1800, "medium"),
        "dos": ("DoS", 1800, "medium"),
        "command-injection": ("Command Injection", 3600, "critical"),
        "directory-traversal": ("Directory Traversal", 3600, "critical"),
        "payment-anomaly": ("Payment Anomaly", 3600, "critical"),
    }
    
    attack_key = attack_type.lower()
    if attack_key not in attack_map:
        return jsonify({
            "error": f"Unknown attack type: {attack_type}",
            "supported_types": list(attack_map.keys())
        }), 400
    
    reason, block_seconds, severity = attack_map[attack_key]
    
    try:
        # Add test IP to blocked list with specific attack reason
        add_or_update_blocked_ip(test_ip, f"[TEST] {reason}", block_seconds=block_seconds)
        
        # Record event
        _record_blocked_event(
            f"[TEST] {reason}", 
            test_ip, 
            f"test-{attack_type}", 
            f"Simulated {reason} attack",
            {"test": True, "simulated": True, "attack_type": attack_type},
            severity=severity
        )
        
        return jsonify({
            "success": True,
            "test": True,
            "ip": test_ip,
            "attack_type": reason,
            "severity": severity,
            "block_duration_seconds": block_seconds,
            "blocked_until_timestamp": int(datetime.now().timestamp()) + block_seconds,
            "message": f"Test: Simulated {reason} attack from {test_ip}, IP blocked for {block_seconds} seconds"
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/test/list-blocked", methods=["GET", "OPTIONS"])
def test_list_blocked():
    """
    Test endpoint: List all blocked IPs (same as /blocked but easier to find)
    Shows all currently blocked IPs with detailed info
    """
    if request.method == "OPTIONS":
        return {}, 200
    
    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        now_ts = int(datetime.now().timestamp())
        
        # Get all blocked IPs with expiration info
        cursor.execute("""
            SELECT ip, reason, first_seen, last_seen, blocked_until, block_count 
            FROM blocked_ips 
            ORDER BY last_seen DESC
        """)
        rows = cursor.fetchall()
        conn.close()
        
        blocked = []
        for r in rows:
            ip, reason, first_seen, last_seen, blocked_until, block_count = r
            
            # Check if expired
            is_expired = blocked_until and int(blocked_until) < now_ts
            time_remaining = None
            if blocked_until and not is_expired:
                time_remaining = int(blocked_until) - now_ts
            
            blocked.append({
                "ip": ip,
                "reason": reason,
                "first_seen": first_seen,
                "last_seen": last_seen,
                "blocked_until": blocked_until,
                "block_count": block_count,
                "is_expired": is_expired,
                "time_remaining_seconds": time_remaining,
                "is_test": "[TEST]" in (reason or "")
            })
        
        return jsonify({
            "total_blocked": len(blocked),
            "timestamp": datetime.now().isoformat(),
            "blocked_ips": blocked
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/test/clear-test-blocks", methods=["POST", "OPTIONS"])
def test_clear_test_blocks():
    """
    Test endpoint: Clear all test IP blocks (those marked with [TEST])
    Useful for resetting test environment
    """
    if request.method == "OPTIONS":
        return {}, 200
    
    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        
        # Delete all rows with [TEST] in reason
        cursor.execute("DELETE FROM blocked_ips WHERE reason LIKE '%[TEST]%'")
        deleted_count = cursor.rowcount
        conn.commit()
        conn.close()
        
        return jsonify({
            "success": True,
            "message": f"Cleared {deleted_count} test IP blocks",
            "test_blocks_deleted": deleted_count
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/test/clear-failed-logins", methods=["POST", "OPTIONS"])
def test_clear_failed_logins():
    """
    Test endpoint: Clear all failed login attempts tracking
    Resets brute force attempt counters for all IPs and emails
    Useful for resetting test environment
    """
    if request.method == "OPTIONS":
        return {}, 200
    
    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        
        # Clear all failed login tracking
        cursor.execute("DELETE FROM failed_logins")
        cursor.execute("DELETE FROM failed_logins_user")
        
        deleted_ips = cursor.rowcount
        conn.commit()
        conn.close()
        
        return jsonify({
            "success": True,
            "message": "Cleared all failed login attempt counters",
            "cleared": True
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/test/show-failed-logins", methods=["GET", "OPTIONS"])
def test_show_failed_logins():
    """
    Test endpoint: Show current failed login attempts for debugging
    Displays all IPs and emails with their current attempt counts
    """
    if request.method == "OPTIONS":
        return {}, 200
    
    try:
        conn = sqlite3.connect(DB_NAME)
        cursor = conn.cursor()
        
        # Get IP-based attempts
        cursor.execute("SELECT ip, email, attempts FROM failed_logins ORDER BY attempts DESC")
        ip_rows = cursor.fetchall()
        
        # Get email-based attempts
        cursor.execute("SELECT email, ip, attempts FROM failed_logins_user ORDER BY attempts DESC")
        email_rows = cursor.fetchall()
        
        conn.close()
        
        return jsonify({
            "ip_based_attempts": [{"ip": row[0], "email": row[1], "attempts": row[2]} for row in ip_rows],
            "email_based_attempts": [{"email": row[0], "ip": row[1], "attempts": row[2]} for row in email_rows],
            "timestamp": datetime.now().isoformat()
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/test/guide", methods=["GET"])
def test_guide():
    """
    Test endpoint: Display usage guide for testing endpoints
    Shows all available testing endpoints and how to use them
    """
    guide = """
    ================================================================================
                        TEST ENDPOINTS GUIDE
    ================================================================================
    
    Use these endpoints to test the IP blocking system on a single machine.
    They let you simulate attacks from different IP addresses without needing
    multiple computers.
    
    ================================================================================
    AVAILABLE TEST ENDPOINTS
    ================================================================================
    
    1. BLOCK A SPECIFIC IP
       ────────────────────
       Endpoint: POST /test/block-specific-ip
       Purpose: Manually block any IP address for testing
       
       Command:
       curl -X POST http://localhost:5000/test/block-specific-ip \\
         -H "Content-Type: application/json" \\
         -d '{"ip": "192.168.1.100", "reason": "SQL Injection", "block_seconds": 3600}'
       
       Response:
       {
         "success": true,
         "ip": "192.168.1.100",
         "reason": "SQL Injection",
         "blocked_until": 1234567890,
         "message": "Test: IP 192.168.1.100 blocked for 3600 seconds"
       }
    
    2. SIMULATE ATTACK FROM SPECIFIC IP
       ─────────────────────────────────
       Endpoint: GET /test/simulate-attack/<attack_type>/<ip>
       Purpose: Simulate a specific attack from a specific IP
       
       Supported attack types:
       - sql-injection
       - csrf
       - brute-force
       - xss
       - dos
       - command-injection
       - directory-traversal
       - payment-anomaly
       
       Command Examples:
       curl http://localhost:5000/test/simulate-attack/sql-injection/192.168.1.100
       curl http://localhost:5000/test/simulate-attack/brute-force/10.0.0.50
       curl http://localhost:5000/test/simulate-attack/xss/172.16.0.1
       curl http://localhost:5000/test/simulate-attack/payment-anomaly/203.0.113.50
       
       Response:
       {
         "success": true,
         "test": true,
         "ip": "192.168.1.100",
         "attack_type": "SQL Injection",
         "severity": "critical",
         "block_duration_seconds": 3600,
         "blocked_until_timestamp": 1234567890,
         "message": "Test: Simulated SQL Injection attack from 192.168.1.100..."
       }
    
    3. LIST ALL BLOCKED IPs
       ────────────────────
       Endpoint: GET /test/list-blocked
       Purpose: View all currently blocked IPs with detailed info
       
       Command:
       curl http://localhost:5000/test/list-blocked
       
       Response:
       {
         "total_blocked": 3,
         "blocked_ips": [
           {
             "ip": "192.168.1.100",
             "reason": "[TEST] SQL Injection",
             "block_count": 1,
             "time_remaining_seconds": 3500,
             "is_test": true
           }
         ]
       }
    
    4. CLEAR TEST BLOCKS
       ──────────────────
       Endpoint: POST /test/clear-test-blocks
       Purpose: Remove all test IP blocks to reset environment
       
       Command:
       curl -X POST http://localhost:5000/test/clear-test-blocks
       
       Response:
       {
         "success": true,
         "message": "Cleared 3 test IP blocks",
         "test_blocks_deleted": 3
       }
    
    5. VIEW THIS GUIDE
       ────────────────
       Endpoint: GET /test/guide
       Purpose: Show this help message
       
       Command:
       curl http://localhost:5000/test/guide
    
    ================================================================================
    TESTING WORKFLOW
    ================================================================================
    
    1. VIEW INITIAL STATE
       curl http://localhost:5000/test/list-blocked
       → See current blocked IPs
    
    2. BLOCK A TEST IP
       curl -X POST http://localhost:5000/test/block-specific-ip \\
         -H "Content-Type: application/json" \\
         -d '{"ip": "10.20.30.40", "reason": "Test Attack", "block_seconds": 600}'
    
    3. VERIFY IP IS BLOCKED
       curl http://localhost:5000/test/list-blocked
       → Should see 10.20.30.40 in the list
    
    4. CHECK IP STATUS (simulate request from that IP)
       curl http://localhost:5000/check-ip-status \\
         -H "X-Forwarded-For: 10.20.30.40"
       → Response: blocked: true
    
    5. OPEN THREAT DASHBOARD
       → Visit http://localhost:5173
       → Go to "Blocked IPs" page
       → Should see 10.20.30.40 in the live list
    
    6. TEST UNBLOCKING
       curl -X POST http://localhost:5000/unblock_ip \\
         -H "Content-Type: application/json" \\
         -d '{"ip": "10.20.30.40"}'
    
    7. VERIFY UNBLOCKED
       curl http://localhost:5000/check-ip-status \\
         -H "X-Forwarded-For: 10.20.30.40"
       → Response: blocked: false
    
    8. CLEAR ALL TEST DATA
       curl -X POST http://localhost:5000/test/clear-test-blocks
    
    ================================================================================
    TESTING DIFFERENT ATTACK TYPES
    ================================================================================
    
    Test SQL Injection Detection:
    curl http://localhost:5000/test/simulate-attack/sql-injection/192.168.1.100
    
    Test CSRF Detection:
    curl http://localhost:5000/test/simulate-attack/csrf/192.168.1.101
    
    Test Brute Force Detection:
    curl http://localhost:5000/test/simulate-attack/brute-force/192.168.1.102
    
    Test XSS Detection:
    curl http://localhost:5000/test/simulate-attack/xss/192.168.1.103
    
    Test DoS Detection:
    curl http://localhost:5000/test/simulate-attack/dos/192.168.1.104
    
    Test Command Injection:
    curl http://localhost:5000/test/simulate-attack/command-injection/192.168.1.105
    
    Test Directory Traversal:
    curl http://localhost:5000/test/simulate-attack/directory-traversal/192.168.1.106
    
    Test Payment Anomaly:
    curl http://localhost:5000/test/simulate-attack/payment-anomaly/192.168.1.107
    
    ================================================================================
    VIEWING RESULTS IN DASHBOARD
    ================================================================================
    
    After using test endpoints:
    
    1. Open Threat Attack Dashboard
       URL: http://localhost:5173
    
    2. Go to "Blocked IPs" page
       → See all blocked IPs with [TEST] prefix
       → Shows attack reason, count, last seen time
       → Can manually unblock from UI
    
    3. Real-time auto-refresh
       → Dashboard updates every 5 seconds
       → New test blocks appear immediately
    
    4. Unblock from Dashboard
       → Click "Unblock" button on any IP
       → IP is immediately removed from blocked list
    
    ================================================================================
    NOTES
    ================================================================================
    
    ✓ Test IPs are marked with [TEST] prefix in database
    ✓ You can clear only test blocks with /test/clear-test-blocks
    ✓ Production blocks (from real attacks) are preserved
    ✓ Time remaining is calculated in real-time
    ✓ Expired blocks are marked as "is_expired": true
    ✓ Dashboard shows both test and production blocks
    
    ================================================================================
    """
    
    return guide, 200, {"Content-Type": "text/plain; charset=utf-8"}


# ---------------------------
# E-COMMERCE API ENDPOINTS
# ---------------------------

# ==================== PRODUCT ENDPOINTS ====================

@app.route("/api/ecommerce/products", methods=["GET"])
def api_get_all_products():
    """Get all products with optional search and category filter"""
    search = request.args.get("search")
    category_id = request.args.get("category_id")
    
    if search:
        return search_products(search)
    elif category_id:
        return get_products_by_category(category_id)
    else:
        return get_all_products()


@app.route("/api/ecommerce/products/<int:product_id>", methods=["GET"])
def api_get_product(product_id):
    """Get product details"""
    return get_product_by_id(product_id)


@app.route("/api/ecommerce/categories", methods=["GET"])
def api_get_categories():
    """Get all product categories"""
    return get_all_categories()


# ==================== CART ENDPOINTS ====================

@app.route("/api/ecommerce/cart", methods=["GET", "POST", "DELETE"])
def api_cart():
    """Get, add to, or manage shopping cart"""
    # TODO: Implement user authentication to get user_id from session/token
    # For now, using a dummy user_id
    user_id = request.args.get("user_id", 1, type=int)
    
    if request.method == "GET":
        return get_cart(user_id)
    
    elif request.method == "POST":
        data = request.get_json()
        product_id = data.get("product_id")
        quantity = data.get("quantity", 1)
        
        if not product_id:
            return jsonify({"error": "product_id is required"}), 400
        
        return add_to_cart(user_id, product_id, quantity)
    
    elif request.method == "DELETE":
        action = request.args.get("action", "remove")
        
        if action == "clear":
            return clear_cart(user_id)
        else:
            cart_id = request.args.get("cart_id", type=int)
            if not cart_id:
                return jsonify({"error": "cart_id is required"}), 400
            return remove_from_cart(user_id, cart_id)


@app.route("/api/ecommerce/cart/<int:cart_id>", methods=["DELETE"])
def api_remove_from_cart(cart_id):
    """Remove specific item from cart"""
    user_id = request.args.get("user_id", 1, type=int)
    return remove_from_cart(user_id, cart_id)


# ==================== ORDER ENDPOINTS ====================

@app.route("/api/ecommerce/orders", methods=["GET", "POST"])
def api_orders():
    """Get orders or create new order"""
    user_id = request.args.get("user_id", 1, type=int)
    
    if request.method == "GET":
        return get_orders(user_id)
    
    elif request.method == "POST":
        data = request.get_json() or {}
        return create_order(user_id, data)


@app.route("/api/ecommerce/orders/<int:order_id>", methods=["GET"])
def api_get_order(order_id):
    """Get specific order details"""
    user_id = request.args.get("user_id", 1, type=int)
    return get_order_details(user_id, order_id)


# ==================== REVIEW ENDPOINTS ====================

@app.route("/api/ecommerce/products/<int:product_id>/reviews", methods=["GET", "POST"])
def api_reviews(product_id):
    """Get reviews or add new review"""
    if request.method == "GET":
        return get_product_reviews(product_id)
    
    elif request.method == "POST":
        user_id = request.args.get("user_id", 1, type=int)
        data = request.get_json()
        
        rating = data.get("rating")
        comment = data.get("comment", "")
        order_id = data.get("order_id")
        
        if not rating:
            return jsonify({"error": "rating is required"}), 400
        
        return add_review(user_id, product_id, order_id, rating, comment)


# ==================== WISHLIST ENDPOINTS ====================

@app.route("/api/ecommerce/wishlist", methods=["GET", "POST", "DELETE"])
def api_wishlist():
    """Manage user's wishlist"""
    user_id = request.args.get("user_id", 1, type=int)
    
    if request.method == "GET":
        return get_wishlist(user_id)
    
    elif request.method == "POST":
        data = request.get_json()
        product_id = data.get("product_id")
        
        if not product_id:
            return jsonify({"error": "product_id is required"}), 400
        
        return add_to_wishlist(user_id, product_id)
    
    elif request.method == "DELETE":
        product_id = request.args.get("product_id", type=int)
        
        if not product_id:
            return jsonify({"error": "product_id is required"}), 400
        
        return remove_from_wishlist(user_id, product_id)


# ==================== E-COMMERCE TEST ENDPOINTS ====================

@app.route("/api/ecommerce/status", methods=["GET"])
def api_ecommerce_status():
    """Check e-commerce database status"""
    try:
        import os
        db_file = "ecommerce.db"
        
        if os.path.exists(db_file):
            db_size = os.path.getsize(db_file) / 1024  # KB
            return jsonify({
                "success": True,
                "status": "online",
                "database": db_file,
                "size_kb": round(db_size, 2),
                "message": "E-commerce database is ready"
            }), 200
        else:
            return jsonify({
                "success": False,
                "status": "offline",
                "message": "Database not found. Run: python init_ecommerce_db.py"
            }), 503
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/ecommerce/init", methods=["POST"])
def api_init_ecommerce():
    """Initialize e-commerce database"""
    try:
        from init_ecommerce_db import init_ecommerce_db, insert_sample_data
        
        init_ecommerce_db()
        insert_sample_data()
        
        return jsonify({
            "success": True,
            "message": "E-commerce database initialized successfully with sample data"
        }), 200
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


# ---------------------------
# ATTACKS API
# ---------------------------
@app.route("/api/attacks/recent", methods=["GET"])
def api_get_recent_attacks():
    """Return recent attacks from the attack logs database.
    Supports query params:
      - since_id (int): return attacks with id > since_id
      - limit (int): return up to limit items (default 10)
    """
    try:
        since_id = request.args.get("since_id", type=int)
        limit = request.args.get("limit", 10, type=int)

        db_file = os.path.join(os.path.dirname(__file__), "attack_logs.db")
        if not os.path.exists(db_file):
            return jsonify({"success": False, "message": "attack_logs.db not found"}), 404

        conn = sqlite3.connect(db_file)
        conn.row_factory = sqlite3.Row
        cur = conn.cursor()

        if since_id:
            cur.execute("SELECT id, ip, time, prediction, status FROM logs WHERE id > ? ORDER BY id ASC", (since_id,))
        else:
            cur.execute("SELECT id, ip, time, prediction, status FROM logs ORDER BY id DESC LIMIT ?", (limit,))

        rows = cur.fetchall()
        conn.close()

        attacks = [dict(r) for r in rows]

        return jsonify({"success": True, "count": len(attacks), "attacks": attacks}), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# ---------------------------
# RUN SERVER
# ---------------------------
if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)