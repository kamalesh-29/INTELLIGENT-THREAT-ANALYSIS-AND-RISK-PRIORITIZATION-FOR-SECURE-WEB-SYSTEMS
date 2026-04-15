import axios from "axios";

const API = "http://localhost:5000";

const attackProfiles = {
  "SQL Injection": { request_length: 3200, num_special_chars: 48, num_params: 8, failed_logins: 1, is_attack: 1 },
  "Brute Force": { request_length: 900, num_special_chars: 12, num_params: 2, failed_logins: 20, is_attack: 1 },
  "XSS": { request_length: 2400, num_special_chars: 45, num_params: 6, failed_logins: 0, is_attack: 1 },
  "Directory Traversal": { request_length: 1800, num_special_chars: 34, num_params: 3, failed_logins: 0, is_attack: 1 },
  "Command Injection": { request_length: 2600, num_special_chars: 40, num_params: 4, failed_logins: 0, is_attack: 1 },
  "CSRF": { request_length: 1400, num_special_chars: 18, num_params: 7, failed_logins: 0, is_attack: 1 },
  "DoS": { request_length: 5000, num_special_chars: 22, num_params: 15, failed_logins: 2, is_attack: 1 },
  "Normal": { request_length: 300, num_special_chars: 1, num_params: 1, failed_logins: 0, is_attack: 0 }
};

const clampString = (value = "", max = 256) => {
  if (typeof value !== "string") {
    return String(value ?? "");
  }
  return value.length > max ? value.slice(0, max) : value;
};

const sanitizeMetadata = (metadata = {}) => {
  if (typeof metadata !== "object" || Array.isArray(metadata) || metadata === null) {
    return {};
  }
  const entries = Object.entries(metadata)
    .slice(0, 15)
    .map(([key, value]) => {
      const safeKey = clampString(key, 60);
      if (typeof value === "string") return [safeKey, clampString(value, 256)];
      if (typeof value === "number" || typeof value === "boolean") return [safeKey, value];
      if (typeof value === "object" && value !== null) {
        return [safeKey, sanitizeMetadata(value)];
      }
      return [safeKey, clampString(String(value ?? ""), 120)];
    });

  return Object.fromEntries(entries);
};

const pseudoIpSegment = () => Math.max(1, Math.floor(Math.random() * 240));
const generatePseudoIp = () => `10.${pseudoIpSegment()}.${pseudoIpSegment()}.${pseudoIpSegment()}`;

export const sendAttack = async ({
  dryRun = false,
  attackType = "Normal",
  detectionVector = "client",
  severity = "medium",
  metadata = {},
  payload = "",
  overrides = {}
} = {}) => {
  const profile = attackProfiles[attackType] || {
    request_length: Math.floor(Math.random() * 5000),
    num_special_chars: Math.floor(Math.random() * 50),
    num_params: Math.floor(Math.random() * 10),
    failed_logins: Math.floor(Math.random() * 20),
    is_attack: attackType === "Normal" ? 0 : 1
  };

  const safeMetadata = sanitizeMetadata(metadata);
  const data = {
    ...profile,
    ...overrides,
    ip: overrides.ip || generatePseudoIp(),
    dry_run: dryRun,
    attack_type: attackType,
    detection_vector: detectionVector,
    severity,
    metadata: safeMetadata,
    raw_input: clampString(payload || safeMetadata.sample || "", 512)
  };

  return axios.post(`${API}/predict`, data);
};

export const reportAttack = async (attackType, details = {}) => {
  return sendAttack({ attackType, ...details });
};

export const submitPayment = async (payment, csrf_token = null) => {
  const headers = {};
  if (csrf_token) headers['X-CSRF-Token'] = csrf_token;
  return axios.post(`${API}/payment`, payment, { headers });
};

export const checkIpStatus = async () => {
  const res = await axios.get(`${API}/check-ip-status`);
  return res.data;
};