import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../utils/auth";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      const success = await login(email, password);
      if (!success) {
        alert("Invalid credentials ❌");
        setIsLoading(false);
        return;
      }

      const me = JSON.parse(localStorage.getItem("user"));
      if (me && me.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      alert("Login failed");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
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
      background: Math.random() > 0.8 ? 'rgba(234, 179, 8, 0.4)' : 'rgba(250, 204, 21, 0.2)',
      animation: `float ${15 + Math.random() * 15}s linear infinite`,
      animationDelay: `${Math.random() * 10}s`,
      pointerEvents: 'none'
    }),
    card: {
      position: 'relative',
      zIndex: 10,
      width: '100%',
      maxWidth: '440px',
      background: 'linear-gradient(180deg, rgba(17, 24, 39, 0.95), rgba(3, 7, 18, 0.98))',
      backdropFilter: 'blur(10px)',
      borderRadius: '24px',
      border: '1px solid rgba(245, 158, 11, 0.3)',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(245, 158, 11, 0.1)',
      overflow: 'hidden'
    },
    header: {
      padding: '32px 32px 0 32px',
      textAlign: 'center',
      borderBottom: '1px solid rgba(245, 158, 11, 0.15)'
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
      background: '#f59e0b',
      borderRadius: '50%',
      filter: 'blur(20px)',
      opacity: 0.3,
      animation: 'pulse 2s ease-in-out infinite'
    },
    crownIcon: {
      fontSize: '48px',
      position: 'relative',
      zIndex: 1
    },
    title: {
      fontSize: '28px',
      fontWeight: 'bold',
      background: 'linear-gradient(90deg, #fbbf24, #f59e0b, #d97706)',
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
    adminBadge: {
      display: 'inline-block',
      padding: '4px 12px',
      background: 'rgba(245, 158, 11, 0.15)',
      border: '1px solid rgba(245, 158, 11, 0.3)',
      borderRadius: '20px',
      fontSize: '11px',
      color: '#fbbf24',
      fontWeight: '500',
      marginBottom: '16px'
    },
    form: {
      padding: '32px'
    },
    inputGroup: {
      marginBottom: '24px'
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
    button: {
      width: '100%',
      padding: '14px',
      background: 'linear-gradient(90deg, #d97706, #f59e0b, #fbbf24)',
      border: 'none',
      borderRadius: '12px',
      fontSize: '16px',
      fontWeight: '600',
      color: '#000000',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      marginBottom: '20px',
      position: 'relative',
      overflow: 'hidden'
    },
    buttonLoading: {
      opacity: 0.7,
      cursor: 'not-allowed'
    },
    defaultCredentials: {
      background: 'rgba(245, 158, 11, 0.05)',
      borderRadius: '8px',
      padding: '12px',
      marginBottom: '16px',
      textAlign: 'center',
      border: '1px solid rgba(245, 158, 11, 0.15)'
    },
    defaultText: {
      fontSize: '12px',
      color: '#9ca3af',
      marginBottom: '4px'
    },
    defaultCred: {
      fontSize: '13px',
      color: '#fbbf24',
      fontFamily: 'monospace',
      fontWeight: '500'
    },
    footer: {
      textAlign: 'center',
      paddingTop: '8px'
    },
    link: {
      color: '#fbbf24',
      textDecoration: 'none',
      fontSize: '13px',
      transition: 'color 0.3s ease',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px'
    },
    decorativeLine: {
      height: '2px',
      background: 'linear-gradient(90deg, transparent, #f59e0b, transparent)',
      marginTop: '24px'
    },
    securityInfo: {
      marginTop: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '12px',
      fontSize: '10px',
      color: '#6b7280'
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
            <span style={styles.crownIcon}>👑</span>
          </div>
          <div style={styles.adminBadge}>
            🔐 ADMINISTRATOR ACCESS
          </div>
          <h2 style={styles.title}>Admin Portal</h2>
          <p style={styles.subtitle}>Secure authentication required</p>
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
                onFocus={(e) => e.target.style.borderColor = '#f59e0b'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(75, 85, 99, 0.5)'}
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <div style={styles.inputWrapper}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your admin password"
                style={styles.input}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={handleKeyPress}
                onFocus={(e) => e.target.style.borderColor = '#f59e0b'}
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
          </div>

         

          <button
            style={{
              ...styles.button,
              ...(isLoading ? styles.buttonLoading : {})
            }}
            onClick={handleLogin}
            disabled={isLoading}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 10px 20px -5px rgba(245, 158, 11, 0.4)';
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
                  <circle cx="12" cy="12" r="10" stroke="black" strokeWidth="2" strokeOpacity="0.3" />
                  <path d="M12 2C6.477 2 2 6.477 2 12" stroke="black" strokeWidth="2" strokeLinecap="round" />
                </svg>
                Authenticating...
              </span>
            ) : (
              'Access Admin Dashboard'
            )}
          </button>

          <div style={styles.footer}>
            <Link to="/register" style={styles.link}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" stroke="currentColor" />
              </svg>
              Create user account
            </Link>
          </div>

          <div style={styles.decorativeLine} />
          
        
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

export default Login;