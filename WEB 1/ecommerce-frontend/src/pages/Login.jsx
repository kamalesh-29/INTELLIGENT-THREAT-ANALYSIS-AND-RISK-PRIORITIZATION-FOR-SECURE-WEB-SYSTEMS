import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { inspectText, recordBruteForceAttempt, monitorHighFrequencyEvent } from "../utils/securityMonitor";

const ADMIN_CREDENTIALS = {
  email: "admin@gmail.com",
  password: "admin123",
  name: "Administrator",
};

const SQL_BLOCK_MESSAGE = "Suspicious login payload blocked. Please use valid credentials.";
const SQL_PAYLOAD_PATTERNS = [
  /(\bor\b|\band\b)\s+['\"]?\d['\"]?\s*=\s*['\"]?\d['\"]?/i,
  /['\"]\s*or\s*['\"]?1=1/i,
  /;\s*(drop|insert|update|delete|exec)\b/i,
  /\bunion\b\s+\bselect\b/i,
  /--/,
  /#/,
];

const hasSqlInjectionPayload = (sample = "") => {
  if (!sample) return false;
  return SQL_PAYLOAD_PATTERNS.some((pattern) => pattern.test(sample));
};

// High-confidence SQL indicators (used to block immediately)
const SQL_HIGH_CONFIDENCE = [
  /;\s*(drop|insert|update|delete|exec)\b/i,
  /\bunion\b\s+\bselect\b/i,
  /--/,
  /['\"]\s*or\s*['\"]?1=1/i,
];

const hasHighConfidenceSqlInjection = (sample = "") => {
  if (!sample) return false;
  return SQL_HIGH_CONFIDENCE.some((p) => p.test(sample));
};

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleChange = (evt) => {
    const { name, value } = evt.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    const signal = inspectText(value, { field: name, vector: "login.input" });
    // Only surface an immediate error for high-confidence SQL payloads.
    if (signal === "SQL Injection" || hasHighConfidenceSqlInjection(value)) {
      setError(SQL_BLOCK_MESSAGE);
      return;
    }
    // For lower-confidence signals, show a soft warning but allow typing.
    if (hasSqlInjectionPayload(value)) {
      setError("Suspicious input detected — ensure you're entering your real credentials.");
      return;
    }
    setError("");
  };

  const handleSubmit = async (evt) => {
    evt.preventDefault();

    if (!form.email || !form.password) {
      setError("Email and password are required");
      return;
    }

    const normalizedEmail = (form.email || "").toLowerCase();
    const emailSignal = inspectText(form.email, { field: "email_guard", vector: "login.sql_guard", severity: "high" });
    const passwordSignal = inspectText(form.password, { field: "password_guard", vector: "login.sql_guard", severity: "high" });

    // Only treat as an attack if we have high-confidence indicators or the combined
    // payload contains clear SQL control tokens. This reduces false positives.
    const highConfidence =
      hasHighConfidenceSqlInjection(form.email) ||
      hasHighConfidenceSqlInjection(form.password) ||
      emailSignal === "SQL Injection" ||
      passwordSignal === "SQL Injection";

    if (highConfidence) {
      setError(SQL_BLOCK_MESSAGE);
      recordBruteForceAttempt(normalizedEmail || "unknown", false, "login.sql_guard");
      return;
    }

    setIsLoading(true);

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    monitorHighFrequencyEvent("login_submit", { threshold: 4, windowMs: 10000, vector: "login" });
    inspectText(`${form.email} ${form.password}`, { field: "login_combined", vector: "login.submit", maxLength: 180 });

    const isAdminLogin =
      normalizedEmail === ADMIN_CREDENTIALS.email &&
      form.password === ADMIN_CREDENTIALS.password;

    if (isAdminLogin) {
      setError("");
      localStorage.setItem("failed_login_attempts", "0");
      localStorage.setItem("failed_login_times", JSON.stringify([]));
      recordBruteForceAttempt(form.email || "unknown", true, "login.form");

      localStorage.setItem(
        "admin_session",
        JSON.stringify({
          email: ADMIN_CREDENTIALS.email,
          loginTime: Date.now(),
          expires: Date.now() + 3600000,
        })
      );

      login({ email: ADMIN_CREDENTIALS.email, name: ADMIN_CREDENTIALS.name, role: "admin" });
      setIsLoading(false);
      navigate("/admin");
      return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || [];
    const found = users.find(
      (u) => (u.email || "").toLowerCase() === normalizedEmail
    );

    if (!found || found.password !== form.password) {
      setError("Invalid email or password");

      // Count invalid attempts in localStorage
      const attemptsKey = "invalid_login_attempts";
      let attempts = Number(localStorage.getItem(attemptsKey) || "0") + 1;
      localStorage.setItem(attemptsKey, String(attempts));

      if (attempts >= 2) {
        // Trigger brute force block and report after 2 invalid attempts
        recordBruteForceAttempt(form.email || "unknown", false, "login.form");
        window.dispatchEvent(new CustomEvent('ip-blocked', { detail: { message: "Brute force attack detected: Your IP has been blocked due to multiple invalid login attempts." } }));
        localStorage.setItem(attemptsKey, "0"); // reset after block
      }
      setIsLoading(false);
      return;
    }

    setError("");
    localStorage.setItem("failed_login_attempts", "0");
    localStorage.setItem("failed_login_times", JSON.stringify([]));
    localStorage.setItem("invalid_login_attempts", "0"); // reset invalid attempts on success
    recordBruteForceAttempt(form.email || "unknown", true, "login.form");

    if (rememberMe) {
      localStorage.setItem("remembered_email", form.email);
    } else {
      localStorage.removeItem("remembered_email");
    }

    login({ email: found.email, name: found.name });
    setIsLoading(false);
    navigate("/dashboard");
  };

  // Load remembered email on component mount
  useState(() => {
    const remembered = localStorage.getItem("remembered_email");
    if (remembered) {
      setForm(prev => ({ ...prev, email: remembered }));
      setRememberMe(true);
    }
  }, []);

  return (
    <div style={styles.container}>
      {/* Background Animation */}
      <div style={styles.bgAnimation}>
        <div style={styles.particle1}></div>
        <div style={styles.particle2}></div>
        <div style={styles.particle3}></div>
        <div style={styles.gradientOrb}></div>
      </div>

      {/* Main Card */}
      <div style={styles.card}>
        <div style={styles.cardContent}>
          {/* Header */}
          <div style={styles.header}>
            <div style={styles.logo}>
              <span style={styles.logoText}>Store<span style={styles.logoAccent}>Hub</span></span>
            </div>
            <h2 style={styles.title}>Welcome Back</h2>
            <p style={styles.subtitle}>Sign in to continue shopping</p>
          </div>

          

          {/* Form */}
          <form style={styles.form} onSubmit={handleSubmit}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                {/* Removed email icon */}
                Email Address
              </label>
              <div style={styles.inputWrapper}>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  style={styles.input}
                  disabled={isLoading}
                />
                {/* Removed input check icon */}
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                {/* Removed password icon */}
                Password
              </label>
              <div style={styles.inputWrapper}>
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  style={styles.input}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  style={styles.passwordToggle}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            

            {error && (
              <div style={styles.errorContainer}>
                {/* Removed error icon */}
                <p style={styles.errorMessage}>{error}</p>
              </div>
            )}

            <button 
              type="submit" 
              style={{...styles.submitButton, ...(isLoading ? styles.submitButtonLoading : {})}}
              disabled={isLoading}
            >
              {isLoading ? (
                <span style={styles.loaderSpinner}>
                  {/* Removed spinner icon */}
                  Signing in...
                </span>
              ) : (
                <span>
                  Sign In
                  {/* Removed button arrow icon */}
                </span>
              )}
            </button>
          </form>

          {/* Divider */}
          <div style={styles.divider}>
            <span style={styles.dividerLine}></span>
            <span style={styles.dividerText}>or continue with</span>
            <span style={styles.dividerLine}></span>
          </div>

        

          {/* Footer */}
          <div style={styles.footer}>
            <p style={styles.footerText}>
              Don't have an account?{" "}
              <Link to="/register" style={styles.link}>
                Create one now
              </Link>
            </p>
            <p style={styles.footerText}>
              
              <Link to="/" style={styles.link}>
                Back to Home
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #fef9f0 0%, #ffffff 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  },
  bgAnimation: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  gradientOrb: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: '600px',
    height: '600px',
    transform: 'translate(-50%, -50%)',
    background: 'radial-gradient(circle, rgba(249, 115, 22, 0.08) 0%, rgba(249, 115, 22, 0.02) 70%)',
    borderRadius: '50%',
    animation: 'pulse 8s ease-in-out infinite',
  },
  particle1: {
    position: 'absolute',
    top: '10%',
    right: '5%',
    width: '300px',
    height: '300px',
    background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.05) 0%, rgba(249, 115, 22, 0.01) 100%)',
    borderRadius: '50%',
    animation: 'float 20s infinite',
  },
  particle2: {
    position: 'absolute',
    bottom: '10%',
    left: '5%',
    width: '250px',
    height: '250px',
    background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.03) 0%, rgba(0, 0, 0, 0.01) 100%)',
    borderRadius: '50%',
    animation: 'float 15s infinite reverse',
  },
  particle3: {
    position: 'absolute',
    top: '40%',
    left: '20%',
    width: '150px',
    height: '150px',
    background: 'rgba(249, 115, 22, 0.03)',
    borderRadius: '50%',
    animation: 'pulse 10s infinite',
  },
  card: {
    position: 'relative',
    zIndex: 1,
    width: '100%',
    maxWidth: '480px',
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    backdropFilter: 'blur(10px)',
    borderRadius: '32px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    overflow: 'hidden',
    transform: 'translateY(0)',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    animation: 'slideUp 0.6s ease-out',
  },
  cardContent: {
    padding: '2.5rem',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  logo: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '1.5rem',
    fontSize: '1.25rem',
    fontWeight: 'bold',
  },
  logoIcon: {
    fontSize: '1.5rem',
  },
  logoText: {
    color: '#1a1a1a',
  },
  logoAccent: {
    color: '#f97316',
  },
  title: {
    fontSize: '1.875rem',
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: '0.5rem',
  },
  subtitle: {
    fontSize: '0.875rem',
    color: '#666666',
  },
  securityAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '1rem',
    backgroundColor: '#fffbeb',
    borderLeft: '4px solid #f97316',
    borderRadius: '12px',
    marginBottom: '1.5rem',
    fontSize: '0.875rem',
    '& p': {
      margin: 0,
      fontSize: '0.75rem',
      color: '#92400e',
    },
    '& strong': {
      fontSize: '0.8rem',
      color: '#f97316',
    },
  },
  securityIcon: {
    fontSize: '1.25rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#374151',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    lineHeight: 1.2,
    minHeight: '28px',
  },
  labelIcon: {
    fontSize: '1.15rem',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '1.5em',
  },
  inputWrapper: {
    position: 'relative',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
  },
  input: {
    width: '100%',
    padding: '0.875rem 1rem',
    fontSize: '0.95rem',
    border: '1.5px solid #e5e7eb',
    borderRadius: '12px',
    backgroundColor: 'white',
    color: '#1a1a1a',
    transition: 'all 0.2s ease',
    outline: 'none',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    '&:focus': {
      borderColor: '#f97316',
      boxShadow: '0 0 0 3px rgba(249, 115, 22, 0.1)',
    },
  },
  inputCheck: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#10b981',
    fontSize: '1rem',
    fontWeight: 'bold',
  },
  passwordToggle: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1.1rem',
    padding: 0,
    opacity: 0.6,
    transition: 'opacity 0.2s ease',
  },
  optionsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '-0.25rem',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
    accentColor: '#f97316',
  },
  checkboxText: {
    fontSize: '0.875rem',
    color: '#6b7280',
  },
  forgotLink: {
    fontSize: '0.875rem',
    color: '#f97316',
    textDecoration: 'none',
    transition: 'color 0.2s ease',
  },
  errorContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem',
    backgroundColor: '#fef2f2',
    borderRadius: '12px',
    border: '1px solid #fee2e2',
  },
  errorIcon: {
    fontSize: '1rem',
  },
  errorMessage: {
    fontSize: '0.875rem',
    color: '#dc2626',
    margin: 0,
    flex: 1,
  },
  submitButton: {
    backgroundColor: '#f97316',
    color: 'white',
    border: 'none',
    padding: '1rem',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    marginTop: '0.5rem',
    fontFamily: 'inherit',
    position: 'relative',
    overflow: 'hidden',
  },
  submitButtonLoading: {
    opacity: 0.7,
    cursor: 'not-allowed',
  },
  buttonArrow: {
    marginLeft: '8px',
    transition: 'transform 0.2s ease',
    display: 'inline-block',
  },
  loaderSpinner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  spinner: {
    width: '18px',
    height: '18px',
    border: '2px solid rgba(255, 255, 255, 0.3)',
    borderTopColor: 'white',
    borderRadius: '50%',
    animation: 'spin 0.6s linear infinite',
    display: 'inline-block',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    margin: '1.5rem 0',
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    backgroundColor: '#e5e7eb',
  },
  dividerText: {
    fontSize: '0.75rem',
    color: '#9ca3af',
    textTransform: 'uppercase',
  },
  socialButtons: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '0.75rem',
    marginBottom: '1.5rem',
  },
  socialButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '0.75rem',
    backgroundColor: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#374151',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  socialIcon: {
    fontWeight: 'bold',
    fontSize: '1rem',
  },
  footer: {
    textAlign: 'center',
  },
  footerText: {
    fontSize: '0.875rem',
    color: '#6b7280',
    marginBottom: '0.75rem',
  },
  link: {
    color: '#f97316',
    textDecoration: 'none',
    fontWeight: '500',
    transition: 'color 0.2s ease',
  },
  demoCredentials: {
    fontSize: '0.75rem',
    color: '#9ca3af',
    margin: 0,
    padding: '0.5rem',
    backgroundColor: '#f9fafb',
    borderRadius: '8px',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
  },
  demoIcon: {
    fontSize: '0.875rem',
  },
};

// Add CSS animations
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @keyframes float {
    0%, 100% {
      transform: translate(0, 0) rotate(0deg);
    }
    50% {
      transform: translate(20px, -20px) rotate(5deg);
    }
  }
  
  @keyframes pulse {
    0%, 100% {
      transform: scale(1);
      opacity: 0.5;
    }
    50% {
      transform: scale(1.1);
      opacity: 0.8;
    }
  }
  
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  
  input:focus {
    border-color: #f97316 !important;
    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1) !important;
  }
  
  button:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
  }
  
  button:active:not(:disabled) {
    transform: translateY(0);
  }
  
  .social-button:hover {
    background-color: #f3f4f6;
    border-color: #f97316;
    transform: translateY(-2px);
  }
  
  .link:hover {
    color: #fb923c;
    text-decoration: underline;
  }
  
  .forgot-link:hover {
    color: #fb923c;
    text-decoration: underline;
  }
  
  @media (max-width: 640px) {
    .card-content {
      padding: 1.5rem !important;
    }
    
    .social-buttons {
      grid-template-columns: 1fr !important;
    }
  }
`;

document.head.appendChild(styleSheet);

export default Login;