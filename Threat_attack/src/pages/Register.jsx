import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register, login } from "../utils/auth";

function Register() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const navigate = useNavigate();

  const handle = async () => {
    // Password validation
    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    
    if (password.length < 6) {
      alert("Password must be at least 6 characters long");
      return;
    }
    
    setIsLoading(true);
    try {
      // client-side SQL injection heuristic check
      const sqlPattern = /;\s*(drop|insert|update|delete|exec)\b|\bunion\b\s+\bselect\b|--|['"]\s*or\s*['"]?1=1/i;
      const suspect = (s) => s && sqlPattern.test(s);
      if (suspect(username) || suspect(email) || suspect(password)) {
        alert("Suspicious input detected. Please remove unexpected characters and try again.");
        setIsLoading(false);
        return;
      }

      await register(email, password, username);
      // auto-login after successful registration
      const ok = await login(email, password);
      if (ok) navigate("/dashboard");
      else navigate("/login");
    } catch (err) {
      alert(err.message || "Register failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handle();
    }
  };

  const checkPasswordStrength = (pwd) => {
    let strength = 0;
    if (pwd.length >= 6) strength++;
    if (pwd.match(/[a-z]/) && pwd.match(/[A-Z]/)) strength++;
    if (pwd.match(/\d/)) strength++;
    if (pwd.match(/[^a-zA-Z\d]/)) strength++;
    setPasswordStrength(strength);
  };

  const getStrengthColor = () => {
    switch(passwordStrength) {
      case 0: return '#6b7280';
      case 1: return '#ef4444';
      case 2: return '#f59e0b';
      case 3: return '#3b82f6';
      case 4: return '#22c55e';
      default: return '#6b7280';
    }
  };

  const getStrengthText = () => {
    switch(passwordStrength) {
      case 0: return 'No password';
      case 1: return 'Weak';
      case 2: return 'Fair';
      case 3: return 'Good';
      case 4: return 'Strong';
      default: return 'No password';
    }
  };

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #030712 0%, #000000 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    },
    bgGrid: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(34, 197, 94, 0.08) 1px, transparent 1px)',
      backgroundSize: '40px 40px',
      pointerEvents: 'none'
    },
    bgGradient: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'radial-gradient(circle at 50% 50%, rgba(34, 197, 94, 0.1), transparent 70%)',
      pointerEvents: 'none'
    },
    particle: (index) => ({
      position: 'absolute',
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      width: `${Math.random() * 3 + 1}px`,
      height: `${Math.random() * 3 + 1}px`,
      borderRadius: '50%',
      background: Math.random() > 0.8 ? 'rgba(34, 197, 94, 0.4)' : 'rgba(74, 222, 128, 0.2)',
      animation: `float ${15 + Math.random() * 15}s linear infinite`,
      animationDelay: `${Math.random() * 10}s`,
      pointerEvents: 'none'
    }),
    card: {
      position: 'relative',
      zIndex: 10,
      width: '100%',
      maxWidth: '480px',
      background: 'linear-gradient(180deg, rgba(17, 24, 39, 0.95), rgba(3, 7, 18, 0.98))',
      backdropFilter: 'blur(10px)',
      borderRadius: '24px',
      border: '1px solid rgba(34, 197, 94, 0.2)',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(34, 197, 94, 0.05)',
      overflow: 'hidden'
    },
    header: {
      padding: '32px 32px 0 32px',
      textAlign: 'center',
      borderBottom: '1px solid rgba(34, 197, 94, 0.1)'
    },
    iconWrapper: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: '20px',
      position: 'relative'
    },
    iconGlow: {
      position: 'absolute',
      inset: 0,
      background: '#22c55e',
      borderRadius: '50%',
      filter: 'blur(20px)',
      opacity: 0.3,
      animation: 'pulse 2s ease-in-out infinite'
    },
    title: {
      fontSize: '28px',
      fontWeight: 'bold',
      background: 'linear-gradient(90deg, #4ade80, #22c55e)',
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
      marginBottom: '8px'
    },
    subtitle: {
      fontSize: '14px',
      color: '#9ca3af',
      marginBottom: '24px'
    },
    form: {
      padding: '32px'
    },
    inputGroup: {
      marginBottom: '20px'
    },
    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: '500',
      color: '#e5e7eb',
      marginBottom: '8px'
    },
    inputWrapper: {
      position: 'relative'
    },
    input: {
      width: '100%',
      padding: '12px 16px',
      background: 'rgba(31, 41, 55, 0.8)',
      border: '1px solid rgba(75, 85, 99, 0.5)',
      borderRadius: '12px',
      fontSize: '14px',
      color: '#ffffff',
      transition: 'all 0.3s ease',
      outline: 'none',
      boxSizing: 'border-box'
    },
    passwordToggle: {
      position: 'absolute',
      right: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      background: 'none',
      border: 'none',
      color: '#9ca3af',
      cursor: 'pointer',
      fontSize: '12px',
      padding: '4px'
    },
    strengthBar: {
      marginTop: '8px',
      height: '4px',
      background: '#374151',
      borderRadius: '2px',
      overflow: 'hidden'
    },
    strengthFill: {
      width: `${(passwordStrength / 4) * 100}%`,
      height: '100%',
      background: getStrengthColor(),
      transition: 'all 0.3s ease'
    },
    strengthText: {
      fontSize: '10px',
      color: getStrengthColor(),
      marginTop: '4px',
      display: 'block'
    },
    button: {
      width: '100%',
      padding: '14px',
      background: 'linear-gradient(90deg, #059669, #10b981)',
      border: 'none',
      borderRadius: '12px',
      fontSize: '16px',
      fontWeight: '600',
      color: '#ffffff',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      marginTop: '8px',
      marginBottom: '20px',
      position: 'relative',
      overflow: 'hidden'
    },
    buttonLoading: {
      opacity: 0.7,
      cursor: 'not-allowed'
    },
    footer: {
      textAlign: 'center'
    },
    link: {
      color: '#4ade80',
      textDecoration: 'none',
      fontSize: '14px',
      transition: 'color 0.3s ease',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px'
    },
    decorativeLine: {
      height: '2px',
      background: 'linear-gradient(90deg, transparent, #22c55e, transparent)',
      marginTop: '24px'
    },
    securityBadges: {
      marginTop: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '12px',
      fontSize: '11px',
      color: '#6b7280'
    },
    requirements: {
      marginTop: '12px',
      fontSize: '11px',
      color: '#6b7280',
      display: 'flex',
      flexWrap: 'wrap',
      gap: '12px',
      justifyContent: 'center'
    },
    requirement: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.bgGrid} />
      <div style={styles.bgGradient} />
      
      {/* Floating Particles */}
      {[...Array(30)].map((_, i) => (
        <div key={i} style={styles.particle(i)} />
      ))}

      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.iconWrapper}>
            <div style={styles.iconGlow} />
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="rgba(34, 197, 94, 0.1)"/>
              <path d="M2 17L12 22L22 17" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
              <path d="M2 12L12 17L22 12" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
              <circle cx="12" cy="12" r="2" fill="#22c55e" stroke="none"/>
            </svg>
          </div>
          <h2 style={styles.title}>Create Account</h2>
          <p style={styles.subtitle}>Join the threat detection network</p>
        </div>

        <div style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email Address</label>
            <div style={styles.inputWrapper}>
              <input
                type="email"
                placeholder="admin@threatattack.com"
                style={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyPress={handleKeyPress}
                onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(75, 85, 99, 0.5)'}
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Username</label>
            <div style={styles.inputWrapper}>
              <input
                type="text"
                placeholder="your handle"
                style={styles.input}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyPress={handleKeyPress}
                onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(75, 85, 99, 0.5)'}
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <div style={styles.inputWrapper}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create a strong password"
                style={styles.input}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  checkPasswordStrength(e.target.value);
                }}
                onKeyPress={handleKeyPress}
                onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(75, 85, 99, 0.5)'}
              />
              <button
                type="button"
                style={styles.passwordToggle}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {password && (
              <>
                <div style={styles.strengthBar}>
                  <div style={styles.strengthFill} />
                </div>
                <span style={styles.strengthText}>
                  Password strength: {getStrengthText()}
                </span>
              </>
            )}
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Confirm Password</label>
            <div style={styles.inputWrapper}>
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                style={styles.input}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onKeyPress={handleKeyPress}
                onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(75, 85, 99, 0.5)'}
              />
              <button
                type="button"
                style={styles.passwordToggle}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {confirmPassword && password !== confirmPassword && (
              <span style={{ fontSize: '11px', color: '#ef4444', marginTop: '4px', display: 'block' }}>
                ⚠️ Passwords do not match
              </span>
            )}
          </div>

          <div style={styles.requirements}>
            <div style={styles.requirement}>
              <span style={{ color: password.length >= 6 ? '#22c55e' : '#6b7280' }}>
                {password.length >= 6 ? '✓' : '○'}
              </span>
              <span>6+ chars</span>
            </div>
            <div style={styles.requirement}>
              <span style={{ color: /[A-Z]/.test(password) && /[a-z]/.test(password) ? '#22c55e' : '#6b7280' }}>
                {/[A-Z]/.test(password) && /[a-z]/.test(password) ? '✓' : '○'}
              </span>
              <span>Upper & Lower</span>
            </div>
            <div style={styles.requirement}>
              <span style={{ color: /\d/.test(password) ? '#22c55e' : '#6b7280' }}>
                {/\d/.test(password) ? '✓' : '○'}
              </span>
              <span>Number</span>
            </div>
            <div style={styles.requirement}>
              <span style={{ color: /[^a-zA-Z\d]/.test(password) ? '#22c55e' : '#6b7280' }}>
                {/[^a-zA-Z\d]/.test(password) ? '✓' : '○'}
              </span>
              <span>Special char</span>
            </div>
          </div>

          <button
            style={{
              ...styles.button,
              ...(isLoading ? styles.buttonLoading : {})
            }}
            onClick={handle}
            disabled={isLoading}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 10px 20px -5px rgba(16, 185, 129, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            {isLoading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ animation: 'spin 1s linear infinite' }}>
                  <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" strokeOpacity="0.3" />
                  <path d="M12 2C6.477 2 2 6.477 2 12" stroke="white" strokeWidth="2" strokeLinecap="round" />
                </svg>
                Creating Account...
              </span>
            ) : (
              'Create Account'
            )}
          </button>

          <div style={styles.footer}>
            <Link to="/login" style={styles.link}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" />
              </svg>
              Already have an account? Sign in
            </Link>
          </div>

          <div style={styles.decorativeLine} />
          
          <div style={styles.securityBadges}>
            <span>🔒 End-to-End Encrypted</span>
            <span>•</span>
            <span>🛡️ GDPR Compliant</span>
            <span>•</span>
            <span>⚡ 2FA Ready</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-20px) translateX(10px); }
          75% { transform: translateY(10px) translateX(-10px); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.1); }
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        input:-webkit-autofill,
        input:-webkit-autofill:hover,
        input:-webkit-autofill:focus,
        input:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 30px rgba(31, 41, 55, 0.8) inset !important;
          -webkit-text-fill-color: #ffffff !important;
        }
        
        * {
          box-sizing: border-box;
        }
      `}</style>
    </div>
  );
}

export default Register;