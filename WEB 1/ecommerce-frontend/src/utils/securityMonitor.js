import { sendAttack } from "../services/api";

const SQL_REGEX = /(\bselect\b|\bunion\b|\bdrop\b|\binsert\b|\bupdate\b|--|\/\*|\bor\s+1=1|';|";)/i;
const SQL_LENGTH_THRESHOLD = 120;
const XSS_REGEX = /<\/?script|onerror\s*=|onload\s*=|javascript:\s*/i;
const DIR_REGEX = /(\.\.(\/|\\)|%2e%2e|%252e%252e|%2f|%5c)/i;
const CMD_REGEX = /(;|&&|\|\||`|\$\(|\bcat\b|\bls\b|\bwget\b|\bcurl\b)/i;

const REPORT_COOLDOWN_MS = 10000;
const BRUTE_FORCE_WINDOW_MS = 15000;
const DOS_DEFAULT_THRESHOLD = 40;
const DOS_DEFAULT_WINDOW_MS = 5000;

const reportCooldowns = new Map();
const loginAttemptBuckets = new Map();
const rateBuckets = new Map();

const shouldThrottle = (key) => {
  const now = Date.now();
  const last = reportCooldowns.get(key) || 0;
  if (now - last < REPORT_COOLDOWN_MS) {
    return true;
  }
  reportCooldowns.set(key, now);
  return false;
};

const dispatchReport = async (attackType, { vector = "client", severity = "medium", metadata = {}, payload } = {}) => {
  const throttleKey = `${attackType}:${vector}`;
  const shouldForce = metadata && metadata.force === true;
  
  if (!shouldForce && shouldThrottle(throttleKey)) {
    return;
  }
  
  if (shouldForce) {
    reportCooldowns.set(throttleKey, Date.now());
  }

  try {
    await sendAttack({
      attackType,
      detectionVector: vector,
      severity,
      metadata,
      payload
    });
  } catch (error) {
    console.warn(`[security] Failed to report ${attackType}`, error);
  }
};

export const inspectText = (value, context = {}) => {
  const sample = typeof value === "string" ? value : String(value ?? "");
  if (!sample) return null;

  const vector = context.vector || "input";
  const severity = context.severity || "medium";
  const baseMetadata = {
    field: context.field,
    vector,
    sample: sample.slice(0, 256)
  };

  if (context.maxLength && sample.length > context.maxLength) {
    dispatchReport("SQL Injection", {
      vector,
      severity: "high",
      metadata: { ...baseMetadata, reason: "Input length exceeded policy" },
      payload: sample
    });
    return "SQL Injection";
  }

  const specialCharCount = (sample.match(/["'`;\-]/g) || []).length;
  if (specialCharCount > 10 || SQL_REGEX.test(sample) || (sample.length > SQL_LENGTH_THRESHOLD && specialCharCount > 3)) {
    dispatchReport("SQL Injection", {
      vector,
      severity: "high",
      metadata: { ...baseMetadata, reason: "SQL keywords or suspicious characters" },
      payload: sample
    });
    return "SQL Injection";
  }

  if (XSS_REGEX.test(sample)) {
    dispatchReport("XSS", {
      vector,
      severity: "high",
      metadata: { ...baseMetadata, reason: "Script tag or browser event handler" },
      payload: sample
    });
    return "XSS";
  }

  if (DIR_REGEX.test(sample)) {
    dispatchReport("Directory Traversal", {
      vector,
      severity: "high",
      metadata: { ...baseMetadata, reason: "Directory traversal tokens detected" },
      payload: sample
    });
    return "Directory Traversal";
  }

  if (CMD_REGEX.test(sample)) {
    dispatchReport("Command Injection", {
      vector,
      severity: "high",
      metadata: { ...baseMetadata, reason: "Shell metacharacters or OS commands" },
      payload: sample
    });
    return "Command Injection";
  }

  return null;
};

export const recordBruteForceAttempt = (identifier = "anonymous", success = false, vector = "login") => {
  const key = identifier.toLowerCase();
  const now = Date.now();
  const windowMs = BRUTE_FORCE_WINDOW_MS;
  const history = loginAttemptBuckets.get(key) || [];
  const fresh = history.filter((ts) => now - ts < windowMs);

  if (success) {
    loginAttemptBuckets.set(key, []);
    return false;
  }

  fresh.push(now);
  loginAttemptBuckets.set(key, fresh);

  if (fresh.length >= 5) {
    dispatchReport("Brute Force", {
      vector,
      severity: "high",
      metadata: {
        identifier: key,
        attempts: fresh.length,
        windowMs
      }
    });
    loginAttemptBuckets.set(key, []);
    return true;
  }

  return false;
};

export const monitorHighFrequencyEvent = (
  eventKey,
  { threshold = DOS_DEFAULT_THRESHOLD, windowMs = DOS_DEFAULT_WINDOW_MS, vector = "client", attackType = "DoS" } = {}
) => {
  if (!eventKey) return false;
  const now = Date.now();
  const history = rateBuckets.get(eventKey) || [];
  const fresh = history.filter((ts) => now - ts < windowMs);
  fresh.push(now);
  rateBuckets.set(eventKey, fresh);

  if (fresh.length >= threshold) {
    dispatchReport(attackType, {
      vector,
      severity: attackType === "DoS" ? "critical" : "medium",
      metadata: { eventKey, count: fresh.length, windowMs },
      payload: `${eventKey}:${fresh.length}`
    });
    rateBuckets.set(eventKey, []);
    return true;
  }

  return false;
};

export const ensureCsrfToken = (storageKey = "csrf_token") => {
  let token = localStorage.getItem(storageKey);
  if (!token) {
    token = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2);
    localStorage.setItem(storageKey, token);
  }
  return token;
};

export const validateCsrfToken = (token, { vector = "checkout" } = {}) => {
  const stored = localStorage.getItem("csrf_token");
  const isValid = stored && token && stored === token;
  if (!isValid) {
    dispatchReport("CSRF", {
      vector,
      severity: "high",
      metadata: {
        vector,
        provided: Boolean(token),
        stored: Boolean(stored)
      }
    });
  }
  return Boolean(isValid);
};

export const reportSuspiciousAction = (attackType, options = {}) => {
  return dispatchReport(attackType, options);
};

export default {
  inspectText,
  recordBruteForceAttempt,
  monitorHighFrequencyEvent,
  ensureCsrfToken,
  validateCsrfToken,
  reportSuspiciousAction
};
