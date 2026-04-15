import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function AdminLogin() {
  const [form, setForm] = useState({ email: "admin@gmail.com", password: "admin123" });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutTime, setLockoutTime] = useState(0);
  const nav = useNavigate();

  useEffect(() => {
    // Check if admin is locked out
    const lockoutUntil = localStorage.getItem("admin_lockout_until");
    if (lockoutUntil && Date.now() < parseInt(lockoutUntil)) {
      setIsLocked(true);
      setLockoutTime(Math.ceil((parseInt(lockoutUntil) - Date.now()) / 1000));
      
      const timer = setInterval(() => {
        const remaining = Math.ceil((parseInt(lockoutUntil) - Date.now()) / 1000);
        if (remaining <= 0) {
          setIsLocked(false);
          localStorage.removeItem("admin_lockout_until");
          setAttempts(0);
          clearInterval(timer);
        } else {
          setLockoutTime(remaining);
        }
      }, 1000);
      
      return () => clearInterval(timer);
    }
    
    // Get stored attempts
    const storedAttempts = localStorage.getItem("admin_failed_attempts");
    if (storedAttempts) {
      setAttempts(parseInt(storedAttempts));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isLocked) {
      setError(`Too many failed attempts. Please wait ${lockoutTime} seconds.`);
      return;
    }
    
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    if (form.email === "admin@gmail.com" && form.password === "admin123") {
      setError("");
      setAttempts(0);
      localStorage.removeItem("admin_failed_attempts");
      localStorage.removeItem("admin_lockout_until");
      
      // Store admin session
      localStorage.setItem("admin_session", JSON.stringify({
        email: form.email,
        loginTime: Date.now(),
        expires: Date.now() + 3600000 // 1 hour
      }));
      
      setIsLoading(false);
      nav("/admin");
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      localStorage.setItem("admin_failed_attempts", newAttempts.toString());
      
      if (newAttempts >= 5) {
        const lockoutDuration = 300000; // 5 minutes
        const lockoutUntil = Date.now() + lockoutDuration;
        localStorage.setItem("admin_lockout_until", lockoutUntil.toString());
        setIsLocked(true);
        setLockoutTime(Math.ceil(lockoutDuration / 1000));
        setError(`Too many failed attempts. Account locked for 5 minutes.`);
      } else {
        setError(`Invalid admin credentials. ${5 - newAttempts} attempts remaining.`);
      }
      setIsLoading(false);
    }
  };

  const fillDefaults = () => {
    setForm({ email: 'admin@gmail.com', password: 'admin123' });
    setError('');
  };

  return (
    <div style={styles.container}>
      {/* Background Elements */}
      <div style={styles.bgElements}>
        <div style={styles.gridPattern}></div>
        <div style={styles.shieldIcon}>🛡️</div>
        <div style={styles.lockIcon}>🔒</div>
      </div>

      {/* Main Card */}
      <div style={styles.card}>
        <div style={styles.cardContent}>
          {/* Header */}
          <div style={styles.header}>
            <div style={styles.adminBadge}>
              <span style={styles.adminIcon}>👑</span>
              <span>Admin Portal</span>
            </div>
            <div style={styles.logo}>
              <span style={styles.logoIcon}>🛍️</span>
              <span style={styles.logoText}>Store<span style={styles.logoAccent}>Hub</span></span>
              <span style={styles.adminTag}>ADMIN</span>
            </div>
            <h2 style={styles.title}>Administrator Access</h2>
            <p style={styles.subtitle}>Secure login for authorized personnel only</p>
          </div>

          {/* Security Notice */}
          <div style={styles.securityNotice}>
            <span style={styles.securityIcon}>🔐</span>
            <div>
              <strong>Secure Area</strong>
              <p>This area is restricted to authorized administrators only.</p>
            </div>
          </div>

          {/* Lockout Warning */}
          {isLocked && (
            <div style={styles.lockoutAlert}>
              <span style={styles.lockoutIcon}>⏰</span>
              <div>
                <strong>Account Temporarily Locked</strong>
                <p>Please wait {lockoutTime} seconds before trying again.</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form style={styles.form} onSubmit={handleSubmit}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <span style={styles.labelIcon}>📧</span>
                Admin Email
              </label>
              <div style={styles.inputWrapper}>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="admin@storehub.com"
                  style={styles.input}
                  disabled={isLoading || isLocked}
                />
                
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <span style={styles.labelIcon}>🔒</span>
                Admin Password
              </label>
              <div style={styles.inputWrapper}>
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your admin password"
                  style={styles.input}
                  disabled={isLoading || isLocked}
                />
                <button
                  type="button"
                  style={styles.passwordToggle}
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLocked}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
              {form.password === "admin123" && (
                <div style={styles.passwordHint}>
                  
                </div>
              )}
            </div>

            {error && (
              <div style={styles.errorContainer}>
                <span style={styles.errorIcon}>⚠️</span>
                <p style={styles.errorMessage}>{error}</p>
              </div>
            )}

            <div style={styles.buttonGroup}>
              <button 
                type="submit" 
                style={{...styles.submitButton, ...(isLoading ? styles.submitButtonLoading : {})}}
                disabled={isLoading || isLocked}
              >
                {isLoading ? (
                  <span style={styles.loaderSpinner}>
                    <span style={styles.spinner}></span>
                    Authenticating...
                  </span>
                ) : (
                  <span>
                    <span style={styles.buttonIcon}>🔑</span>
                    Login as Admin
                    <span style={styles.buttonArrow}>→</span>
                  </span>
                )}
              </button>
              
              
            </div>
          </form>

         

         

          {/* Footer */}
          <div style={styles.footer}>
            <p style={styles.footerText}>
              <Link to="/" style={styles.backLink}>
                ← Back to Home
              </Link>
            </p>
            
          </div>
        </div>
      </div>
    </div>
  );
}

// Add Link component for navigation
import { Link } from "react-router-dom";

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  },
  bgElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  gridPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: 'linear-gradient(rgba(249, 115, 22, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(249, 115, 22, 0.05) 1px, transparent 1px)',
    backgroundSize: '50px 50px',
    animation: 'moveGrid 20s linear infinite',
  },
  shieldIcon: {
    position: 'absolute',
    top: '10%',
    right: '10%',
    fontSize: '120px',
    opacity: 0.03,
    animation: 'float 15s ease-in-out infinite',
  },
  lockIcon: {
    position: 'absolute',
    bottom: '10%',
    left: '10%',
    fontSize: '100px',
    opacity: 0.03,
    animation: 'float 12s ease-in-out infinite reverse',
  },
  card: {
    position: 'relative',
    zIndex: 1,
    width: '100%',
    maxWidth: '520px',
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: '32px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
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
  adminBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: '#f97316',
    color: 'white',
    padding: '0.25rem 0.75rem',
    borderRadius: '100px',
    fontSize: '0.7rem',
    fontWeight: '600',
    marginBottom: '1rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  adminIcon: {
    fontSize: '0.8rem',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    marginBottom: '1rem',
    position: 'relative',
  },
  logoIcon: {
    fontSize: '1.8rem',
  },
  logoText: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  logoAccent: {
    color: '#f97316',
  },
  adminTag: {
    position: 'absolute',
    top: '-8px',
    right: '-30px',
    backgroundColor: '#1a1a1a',
    color: 'white',
    fontSize: '0.6rem',
    padding: '2px 6px',
    borderRadius: '4px',
    fontWeight: 'bold',
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: '0.5rem',
  },
  subtitle: {
    fontSize: '0.875rem',
    color: '#666666',
  },
  securityNotice: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '1rem',
    backgroundColor: '#fef3c7',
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
  lockoutAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '1rem',
    backgroundColor: '#fee2e2',
    borderLeft: '4px solid #dc2626',
    borderRadius: '12px',
    marginBottom: '1.5rem',
    '& p': {
      margin: 0,
      fontSize: '0.75rem',
      color: '#991b1b',
    },
    '& strong': {
      fontSize: '0.8rem',
      color: '#dc2626',
    },
  },
  lockoutIcon: {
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
    gap: '6px',
  },
  labelIcon: {
    fontSize: '1rem',
  },
  inputWrapper: {
    position: 'relative',
    width: '100%',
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
  inputBadge: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: '#f3f4f6',
    color: '#6b7280',
    fontSize: '0.7rem',
    padding: '2px 6px',
    borderRadius: '4px',
    fontWeight: '500',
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
  passwordHint: {
    fontSize: '0.7rem',
    color: '#f97316',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    marginTop: '0.25rem',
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
  buttonGroup: {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.5rem',
  },
  submitButton: {
    flex: 2,
    backgroundColor: '#f97316',
    color: 'white',
    border: 'none',
    padding: '0.875rem',
    borderRadius: '12px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  submitButtonLoading: {
    opacity: 0.7,
    cursor: 'not-allowed',
  },
  defaultButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    color: '#374151',
    border: '1px solid #e5e7eb',
    padding: '0.875rem',
    borderRadius: '12px',
    fontSize: '0.9rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
  },
  buttonIcon: {
    fontSize: '1rem',
  },
  buttonArrow: {
    marginLeft: '4px',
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
    margin: '1.5rem 0 1rem',
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    backgroundColor: '#e5e7eb',
  },
  dividerText: {
    fontSize: '0.7rem',
    color: '#9ca3af',
    textTransform: 'uppercase',
    fontWeight: '500',
  },
  securityFeatures: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '0.75rem',
    marginBottom: '1.5rem',
  },
  securityFeature: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: '6px',
    padding: '0.75rem',
    backgroundColor: '#f9fafb',
    borderRadius: '10px',
    '& strong': {
      fontSize: '0.7rem',
      color: '#1a1a1a',
    },
    '& p': {
      fontSize: '0.6rem',
      color: '#6b7280',
      margin: 0,
    },
  },
  featureIcon: {
    fontSize: '1.25rem',
  },
  footer: {
    textAlign: 'center',
    marginTop: '1rem',
  },
  footerText: {
    fontSize: '0.875rem',
    marginBottom: '0.75rem',
  },
  backLink: {
    color: '#f97316',
    textDecoration: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    transition: 'color 0.2s ease',
  },
  demoNote: {
    fontSize: '0.7rem',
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
    fontSize: '0.8rem',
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
  
  @keyframes moveGrid {
    0% {
      transform: translate(0, 0);
    }
    100% {
      transform: translate(50px, 50px);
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
  }
  
  button:active:not(:disabled) {
    transform: translateY(0);
  }
  
  .submit-button:hover:not(:disabled) {
    box-shadow: 0 4px 12px rgba(249, 115, 22, 0.4);
  }
  
  .default-button:hover:not(:disabled) {
    background-color: #e5e7eb;
    border-color: #f97316;
  }
  
  .back-link:hover {
    color: #fb923c;
    text-decoration: underline;
  }
  
  @media (max-width: 640px) {
    .card-content {
      padding: 1.5rem !important;
    }
    
    .security-features {
      grid-template-columns: 1fr !important;
    }
    
    .button-group {
      flex-direction: column;
    }
  }
`;

document.head.appendChild(styleSheet);

export default AdminLogin;