import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { 
  Shield, 
  Terminal, 
  Activity, 
  Zap, 
  Lock, 
  Globe, 
  ChevronRight,
  Fingerprint,
  Radar,
  Network
} from "lucide-react";

function Home() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearInterval(timer);
    };
  }, []);

  const features = [
    { icon: Zap, title: "Real-time Detection", desc: "Instant threat identification", stat: "<0.3ms", color: "#eab308" },
    { icon: Activity, title: "24/7 Monitoring", desc: "Continuous surveillance", stat: "100% uptime", color: "#10b981" },
    { icon: Lock, title: "Advanced Security", desc: "Military-grade protection", stat: "256-bit", color: "#3b82f6" },
    { icon: Globe, title: "Global Coverage", desc: "Worldwide intelligence", stat: "195+ countries", color: "#a855f7" },
    { icon: Radar, title: "Threat Detection", desc: "Proactive hunting", stat: "10k+ threats", color: "#ef4444" },
    { icon: Network, title: "Network Security", desc: "Advanced firewall", stat: "99.99% secure", color: "#06b6d4" },
  ];

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #030712 0%, #000000 100%)',
      color: '#ffffff',
      fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      position: 'relative',
      overflowX: 'hidden'
    },
    mainContent: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '48px 24px',
      position: 'relative',
      zIndex: 10
    },
    // Background effects
    bgGrid: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      pointerEvents: 'none',
      backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(34, 197, 94, 0.08) 1px, transparent 1px)',
      backgroundSize: '40px 40px'
    },
    bgGradient: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      pointerEvents: 'none',
      transition: 'all 0.3s ease',
      background: `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(34, 197, 94, 0.2), transparent 60%)`
    },
    // Hero section
    statusBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '12px',
      padding: '8px 20px',
      borderRadius: '9999px',
      background: 'rgba(34, 197, 94, 0.1)',
      border: '1px solid rgba(34, 197, 94, 0.3)',
      backdropFilter: 'blur(8px)',
      marginBottom: '32px'
    },
    statusDot: {
      position: 'relative',
      width: '10px',
      height: '10px'
    },
    statusPing: {
      position: 'absolute',
      width: '100%',
      height: '100%',
      borderRadius: '50%',
      backgroundColor: '#22c55e',
      opacity: 0.75,
      animation: 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite'
    },
    statusDotInner: {
      position: 'relative',
      width: '10px',
      height: '10px',
      borderRadius: '50%',
      backgroundColor: '#22c55e'
    },
    statusText: {
      color: '#4ade80',
      fontSize: '14px',
      fontFamily: 'monospace',
      letterSpacing: '1px'
    },
    versionText: {
      color: 'rgba(34, 197, 94, 0.6)',
      fontSize: '12px'
    },
    title: {
      textAlign: 'center',
      marginBottom: '24px'
    },
    titleGradient: {
      background: 'linear-gradient(90deg, #4ade80, #22c55e, #16a34a)',
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
      fontSize: '64px',
      fontWeight: 'bold',
      display: 'inline-block',
      '@media (maxWidth: 768px)': { fontSize: '40px' }
    },
    titleSub: {
      display: 'block',
      fontSize: '40px',
      fontWeight: 'bold',
      color: '#ffffff',
      marginTop: '8px',
      '@media (maxWidth: 768px)': { fontSize: '28px' }
    },
    description: {
      color: '#9ca3af',
      fontSize: '18px',
      textAlign: 'center',
      maxWidth: '800px',
      margin: '0 auto',
      lineHeight: '1.6',
      marginBottom: '48px'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '20px',
      maxWidth: '900px',
      margin: '0 auto 64px auto',
      '@media (maxWidth: 768px)': { gridTemplateColumns: 'repeat(2, 1fr)' }
    },
    statCard: {
      background: 'rgba(17, 24, 39, 0.6)',
      border: '1px solid rgba(34, 197, 94, 0.1)',
      borderRadius: '12px',
      padding: '16px',
      textAlign: 'center',
      transition: 'all 0.3s ease',
      cursor: 'pointer'
    },
    statValue: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#22c55e',
      marginBottom: '8px'
    },
    statLabel: {
      fontSize: '12px',
      color: '#9ca3af'
    },
    // Access Card
    cardWrapper: {
      maxWidth: '650px',
      margin: '0 auto 80px auto'
    },
    card: {
      background: 'linear-gradient(180deg, #111827, #030712)',
      borderRadius: '24px',
      border: '1px solid rgba(34, 197, 94, 0.2)',
      overflow: 'hidden',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
    },
    cardHeader: {
      padding: '32px 32px 0 32px',
      textAlign: 'center'
    },
    shieldWrapper: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: '24px',
      position: 'relative'
    },
    shieldGlow: {
      position: 'absolute',
      inset: 0,
      background: '#22c55e',
      borderRadius: '50%',
      filter: 'blur(24px)',
      opacity: 0.3,
      animation: 'pulse 2s ease-in-out infinite'
    },
    cardTitle: {
      fontSize: '28px',
      fontWeight: 'bold',
      background: 'linear-gradient(90deg, #4ade80, #22c55e)',
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
      marginBottom: '12px'
    },
    biometric: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      marginTop: '12px'
    },
    biometricText: {
      fontSize: '12px',
      color: '#6b7280'
    },
    buttonsContainer: {
      padding: '24px 32px',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    btnLogin: {
      display: 'block',
      width: '100%',
      textDecoration: 'none',
      background: 'linear-gradient(90deg, #2563eb, #3b82f6)',
      borderRadius: '12px',
      overflow: 'hidden',
      transition: 'transform 0.3s ease'
    },
    btnRegister: {
      display: 'block',
      width: '100%',
      textDecoration: 'none',
      background: 'linear-gradient(90deg, #059669, #10b981)',
      borderRadius: '12px',
      overflow: 'hidden',
      transition: 'transform 0.3s ease'
    },
    btnAdmin: {
      display: 'block',
      width: '100%',
      textDecoration: 'none',
      background: 'linear-gradient(90deg, #d97706, #f59e0b)',
      borderRadius: '12px',
      overflow: 'hidden',
      transition: 'transform 0.3s ease'
    },
    btnInner: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px 24px'
    },
    btnLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px'
    },
    btnIcon: {
      width: '48px',
      height: '48px',
      borderRadius: '24px',
      background: 'rgba(255, 255, 255, 0.15)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '24px'
    },
    btnText: {
      textAlign: 'left'
    },
    btnTitle: {
      fontWeight: 'bold',
      fontSize: '16px',
      color: '#ffffff'
    },
    btnSub: {
      fontSize: '12px',
      opacity: 0.85,
      color: '#ffffff'
    },
    btnAdminTitle: {
      fontWeight: 'bold',
      fontSize: '16px',
      color: '#000000'
    },
    btnAdminSub: {
      fontSize: '12px',
      opacity: 0.85,
      color: '#000000'
    },
    // System Status
    statusSection: {
      borderTop: '1px solid rgba(34, 197, 94, 0.1)',
      padding: '24px'
    },
    statusBox: {
      background: 'rgba(17, 24, 39, 0.6)',
      borderRadius: '12px',
      padding: '16px'
    },
    statusHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '16px'
    },
    statusLabel: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    activeBadge: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    activeText: {
      color: '#22c55e',
      fontWeight: 'bold',
      letterSpacing: '1px'
    },
    progressSection: {
      marginBottom: '12px'
    },
    progressHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: '12px',
      color: '#9ca3af',
      marginBottom: '4px'
    },
    progressBar: {
      width: '100%',
      height: '8px',
      background: '#374151',
      borderRadius: '4px',
      overflow: 'hidden'
    },
    progressFill: {
      width: '98.5%',
      height: '100%',
      background: 'linear-gradient(90deg, #22c55e, #10b981)',
      borderRadius: '4px',
      animation: 'pulse 2s ease-in-out infinite'
    },
    scanInfo: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      fontSize: '12px'
    },
    protectionText: {
      color: 'rgba(34, 197, 94, 0.8)',
      fontFamily: 'monospace',
      fontWeight: 'bold'
    },
    // Features
    featuresSection: {
      marginBottom: '60px'
    },
    featuresTitle: {
      textAlign: 'center',
      fontSize: '32px',
      fontWeight: 'bold',
      color: '#ffffff',
      marginBottom: '12px'
    },
    featuresSub: {
      textAlign: 'center',
      color: '#6b7280',
      marginBottom: '48px'
    },
    featuresGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: '20px'
    },
    featureCard: {
      background: 'rgba(17, 24, 39, 0.5)',
      borderRadius: '16px',
      padding: '24px',
      border: '1px solid rgba(255, 255, 255, 0.05)',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      position: 'relative'
    },
    featureIconWrapper: {
      width: '56px',
      height: '56px',
      borderRadius: '12px',
      background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.2), transparent)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '16px'
    },
    featureTitle: {
      fontSize: '18px',
      fontWeight: 'semibold',
      color: '#ffffff',
      marginBottom: '8px'
    },
    featureDesc: {
      fontSize: '14px',
      color: '#9ca3af',
      marginBottom: '12px'
    },
    featureStat: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '4px 10px',
      background: 'rgba(34, 197, 94, 0.1)',
      borderRadius: '8px',
      fontSize: '11px',
      color: '#4ade80',
      fontFamily: 'monospace'
    },
    // Footer
    footer: {
      borderTop: '1px solid rgba(255, 255, 255, 0.05)',
      paddingTop: '32px',
      marginTop: '20px'
    },
    footerInner: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '16px',
      marginBottom: '20px'
    },
    footerLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    footerText: {
      color: '#6b7280',
      fontSize: '12px'
    },
    footerLinks: {
      display: 'flex',
      gap: '20px'
    },
    footerLink: {
      color: '#6b7280',
      textDecoration: 'none',
      fontSize: '12px'
    },
    copyright: {
      color: '#6b7280',
      fontSize: '12px'
    },
    windowsNote: {
      textAlign: 'center',
      marginTop: '16px',
      color: '#6b7280',
      fontSize: '10px',
      letterSpacing: '0.5px'
    }
  };

  return (
    <div style={styles.container}>
      {/* Background Effects */}
      <div style={styles.bgGrid} />
      <div style={styles.bgGradient} />
      
      {/* Floating Particles */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }}>
        {[...Array(40)].map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 3 + 1}px`,
              height: `${Math.random() * 3 + 1}px`,
              borderRadius: '50%',
              background: Math.random() > 0.8 ? 'rgba(34, 197, 94, 0.4)' : 'rgba(74, 222, 128, 0.2)',
              animation: `float ${15 + Math.random() * 15}s linear infinite`,
              animationDelay: `${Math.random() * 10}s`
            }}
          />
        ))}
      </div>

      <div style={styles.mainContent}>
        {/* Hero Section */}
        <div style={{ textAlign: 'center', marginBottom: '80px' }}>
          <div style={styles.statusBadge}>
            <div style={styles.statusDot}>
              <div style={styles.statusPing} />
              <div style={styles.statusDotInner} />
            </div>
            <span style={styles.statusText}>● SECURITY SYSTEM ACTIVE</span>
            <span style={styles.versionText}>v3.0</span>
          </div>

          <div style={styles.title}>
            <h1 style={{ margin: 0 }}>
              <span style={styles.titleGradient}>THREAT ATTACK</span>
              <span style={styles.titleSub}>Detection System</span>
            </h1>
          </div>

          <p style={styles.description}>
            Next-generation cyber threat detection platform powered by advanced AI and machine learning.
            Protect your digital infrastructure with real-time monitoring and instant threat response.
          </p>

          {/* Stats Grid */}
          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <div style={styles.statValue}>99.99%</div>
              <div style={styles.statLabel}>Threat Detection Rate</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statValue}>&lt;0.5s</div>
              <div style={styles.statLabel}>Response Time</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statValue}>24/7</div>
              <div style={styles.statLabel}>Active Monitoring</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statValue}>1M+</div>
              <div style={styles.statLabel}>Threats Blocked</div>
            </div>
          </div>
        </div>

        {/* Access Card */}
        <div style={styles.cardWrapper}>
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.shieldWrapper}>
                <div style={styles.shieldGlow} />
                <Shield size={80} color="#22c55e" style={{ position: 'relative', zIndex: 1 }} />
              </div>
              <h2 style={styles.cardTitle}>Secure Authentication Portal</h2>
              
            </div>

            <div style={styles.buttonsContainer}>
              <Link to="/login" style={styles.btnLogin}>
                <div style={styles.btnInner}>
                  <div style={styles.btnLeft}>
                    <div style={styles.btnIcon}>👤</div>
                    <div style={styles.btnText}>
                      <div style={styles.btnTitle}>User Login</div>
                      <div style={styles.btnSub}>Access your dashboard</div>
                    </div>
                  </div>
                  <ChevronRight size={20} color="#ffffff" />
                </div>
              </Link>

              <Link to="/register" style={styles.btnRegister}>
                <div style={styles.btnInner}>
                  <div style={styles.btnLeft}>
                    <div style={styles.btnIcon}>➕</div>
                    <div style={styles.btnText}>
                      <div style={styles.btnTitle}>Create Account</div>
                      <div style={styles.btnSub}>Join the security network</div>
                    </div>
                  </div>
                  <ChevronRight size={20} color="#ffffff" />
                </div>
              </Link>

              <Link to="/admin" style={styles.btnAdmin}>
                <div style={styles.btnInner}>
                  <div style={styles.btnLeft}>
                    <div style={{ ...styles.btnIcon, background: 'rgba(0, 0, 0, 0.2)' }}>👑</div>
                    <div>
                      <div style={styles.btnAdminTitle}>Admin Portal</div>
                      <div style={styles.btnAdminSub}>System administration</div>
                    </div>
                  </div>
                  <ChevronRight size={20} color="#000000" />
                </div>
              </Link>
            </div>

            <div style={styles.statusSection}>
              <div style={styles.statusBox}>
                <div style={styles.statusHeader}>
                  <div style={styles.statusLabel}>
                    <Terminal size={16} color="#22c55e" />
                    <span style={{ color: '#9ca3af', fontSize: '14px', fontFamily: 'monospace' }}>System Status:</span>
                  </div>
                  <div style={styles.activeBadge}>
                    <div style={styles.statusDot}>
                      <div style={styles.statusPing} />
                      <div style={styles.statusDotInner} />
                    </div>
                    <span style={styles.activeText}>● ACTIVE</span>
                  </div>
                </div>

                <div style={styles.progressSection}>
                  <div style={styles.progressHeader}>
                    <span>Security Posture</span>
                    <span>98.5%</span>
                  </div>
                  <div style={styles.progressBar}>
                    <div style={styles.progressFill} />
                  </div>
                </div>

                <div style={styles.scanInfo}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Activity size={12} color="#22c55e" />
                    <span style={{ color: '#6b7280' }}>Last Scan: {time.toLocaleTimeString()}</span>
                  </div>
                  <span style={styles.protectionText}>PROTECTION MAX</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div style={styles.featuresSection}>
          <h3 style={styles.featuresTitle}>Advanced Security Features</h3>
          <p style={styles.featuresSub}>Powered by next-generation threat intelligence and AI analytics</p>

          <div style={styles.featuresGrid}>
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} style={styles.featureCard}>
                  <div style={styles.featureIconWrapper}>
                    <Icon size={28} color={feature.color} />
                  </div>
                  <h4 style={styles.featureTitle}>{feature.title}</h4>
                  <p style={styles.featureDesc}>{feature.desc}</p>
                  <div style={styles.featureStat}>
                    <Zap size={10} color="#22c55e" />
                    <span>{feature.stat}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <footer style={styles.footer}>
          <div style={styles.footerInner}>
            <div style={styles.footerLeft}>
              <Shield size={20} color="#22c55e" />
              <span style={styles.footerText}>THREAT ATTACK v3.0</span>
              <div style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.1)' }} />
              <span style={styles.footerText}>Enterprise Security Suite</span>
            </div>
            <div style={styles.footerLinks}>
              <a href="#" style={styles.footerLink}>Security Report</a>
              <a href="#" style={styles.footerLink}>Privacy Policy</a>
              <a href="#" style={styles.footerLink}>Terms of Service</a>
              <a href="#" style={styles.footerLink}>24/7 Support</a>
            </div>
            <div style={styles.copyright}>© 2026 Threat Attack Security Systems</div>
          </div>
          <div style={styles.windowsNote}>
            ACTIVATE WINDOWS • GO TO SETTINGS TO ACTIVATE WINDOWS
          </div>
        </footer>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-20px) translateX(10px); }
          75% { transform: translateY(10px) translateX(-10px); }
        }
        
        @keyframes ping {
          75%, 100% {
            transform: scale(2);
            opacity: 0;
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            opacity: 0.3;
          }
          50% {
            opacity: 0.6;
          }
        }
        
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          100% { background-position: 100% 50%; }
        }
        
        a:hover {
          transform: translateY(-2px);
        }
        
        .stat-card:hover, .feature-card:hover {
          transform: translateY(-4px);
          border-color: rgba(34, 197, 94, 0.3);
        }
      `}</style>
    </div>
  );
}

export default Home;