import { useNavigate } from "react-router-dom";
import { logout } from "../utils/auth";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    
    return () => {
      clearInterval(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const styles = {
    navbar: {
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      background: scrolled 
        ? 'linear-gradient(135deg, rgba(17, 24, 39, 0.98), rgba(3, 7, 18, 0.99))'
        : 'linear-gradient(135deg, rgba(17, 24, 39, 0.95), rgba(3, 7, 18, 0.96))',
      backdropFilter: 'blur(10px)',
      borderBottom: `1px solid ${scrolled ? 'rgba(34, 197, 94, 0.3)' : 'rgba(34, 197, 94, 0.15)'}`,
      transition: 'all 0.3s ease',
      padding: '16px 32px',
      boxShadow: scrolled ? '0 4px 20px rgba(0, 0, 0, 0.3)' : 'none'
    },
    container: {
      maxWidth: '1400px',
      margin: '0 auto',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '16px'
    },
    logoSection: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    logoIcon: {
      width: '36px',
      height: '36px',
      background: 'linear-gradient(135deg, #22c55e, #16a34a)',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '20px',
      boxShadow: '0 0 20px rgba(34, 197, 94, 0.3)'
    },
    title: {
      fontSize: '22px',
      fontWeight: 'bold',
      background: 'linear-gradient(135deg, #ffffff 0%, #22c55e 100%)',
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
      margin: 0
    },
    subtitle: {
      fontSize: '11px',
      color: '#9ca3af',
      marginTop: '2px',
      letterSpacing: '0.5px'
    },
    rightSection: {
      display: 'flex',
      alignItems: 'center',
      gap: '24px',
      flexWrap: 'wrap'
    },
    statusSection: {
      display: 'flex',
      alignItems: 'center',
      gap: '20px',
      padding: '8px 16px',
      background: 'rgba(34, 197, 94, 0.05)',
      borderRadius: '40px',
      border: '1px solid rgba(34, 197, 94, 0.2)'
    },
    statusItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px'
    },
    navLink: {
      color: '#ffffff',
      textDecoration: 'none',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'all 0.3s ease',
      padding: '6px 12px',
      borderRadius: '6px',
      cursor: 'pointer',
      '&:hover': {
        background: 'rgba(34, 197, 94, 0.2)',
        color: '#22c55e'
      }
    },
    statusDot: {
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      background: '#22c55e',
      animation: 'pulse 2s ease-in-out infinite'
    },
    statusText: {
      fontSize: '12px',
      color: '#22c55e',
      fontFamily: 'monospace',
      fontWeight: '500'
    },
    timeIcon: {
      fontSize: '14px'
    },
    timeText: {
      fontSize: '12px',
      color: '#e5e7eb',
      fontFamily: 'monospace'
    },
    logoutButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '8px 20px',
      background: 'rgba(239, 68, 68, 0.15)',
      border: '1px solid rgba(239, 68, 68, 0.3)',
      borderRadius: '40px',
      color: '#ff6b6b',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      fontFamily: 'inherit'
    },
    mobileMenuButton: {
      display: 'none',
      background: 'none',
      border: 'none',
      color: '#ffffff',
      fontSize: '24px',
      cursor: 'pointer',
      padding: '8px',
      '@media (maxWidth: 768px)': {
        display: 'block'
      }
    },
    // Responsive styles
    '@media (maxWidth: 768px)': {
      navbar: {
        padding: '12px 20px'
      },
      statusSection: {
        display: 'none'
      },
      logoSection: {
        flex: 1
      }
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      hour12: false 
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <>
      <nav style={styles.navbar}>
        <div style={styles.container}>
          {/* Logo Section */}
          <div style={styles.logoSection}>
            <div style={styles.logoIcon}>
              🛡️
            </div>
            <div>
              <h1 style={styles.title}>THREAT ATTACK</h1>
              <div style={styles.subtitle}>Security Operations Center</div>
            </div>
          </div>

          {/* Right Section */}
          <div style={styles.rightSection}>
            {/* System Status */}
            <div style={styles.statusSection}>
              <div style={styles.statusItem}>
                <div style={styles.statusDot} />
                <span style={styles.timeIcon}>🛡️</span>
              </div>
              <Link to="/dashboard" style={styles.navLink}>Dashboard</Link>
              <Link to="/live" style={styles.navLink}>Live Monitoring</Link>
              <Link to="/invalid" style={styles.navLink}>Invalid Credentials</Link>
              <Link to="/blocked" style={styles.navLink}>Blocked IPs</Link>
              <Link to="/prevention" style={styles.navLink}>Prevention</Link>
              
              
              <div style={styles.statusItem}>
                <span style={styles.timeIcon}>🕐</span>
                <span style={styles.timeText}>{formatTime(currentTime)}</span>
              </div>
              <div style={styles.statusItem}>
                <span style={styles.timeIcon}>📅</span>
                <span style={styles.timeText}>{formatDate(currentTime)}</span>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              style={styles.logoutButton}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.25)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <span>🚪</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.5;
            transform: scale(1.2);
          }
        }
        
        a[href*="/dashboard"],
        a[href*="/live"],
        a[href*="/invalid"],
        a[href*="/blocked"],
        a[href*="/prevention"] {
          color: #ffffff !important;
          text-decoration: none !important;
        }
        
        a[href*="/dashboard"]:hover,
        a[href*="/live"]:hover,
        a[href*="/invalid"]:hover,
        a[href*="/blocked"]:hover,
        a[href*="/prevention"]:hover {
          color: #22c55e !important;
          background: rgba(34, 197, 94, 0.2);
        }
        
        @media (max-width: 768px) {
          .status-section {
            display: none;
          }
        }
      `}</style>
    </>
  );
}

export default Navbar;