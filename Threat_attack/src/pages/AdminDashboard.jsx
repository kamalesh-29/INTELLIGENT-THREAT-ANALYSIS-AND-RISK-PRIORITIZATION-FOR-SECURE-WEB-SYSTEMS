import { useEffect, useState } from "react";
import AttackTable from "../components/AttackTable";
import api from "../services/api";
import { getUser } from "../utils/auth";

function Dashboard() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [stats, setStats] = useState({
    total: 0,
    critical: 0,
    warning: 0,
    info: 0
  });
  const me = getUser();

  useEffect(() => {
    let mounted = true;
    const fetch = async () => {
      try {
        const data = await api.getLogs();
        if (!mounted) return;
        // map to AttackTable shape
        const mappedLogs = data.map((l) => {
          const parts = (l.time || "").split(" ");
          const date = parts[0] || "";
          const timestamp = parts[1] || parts.slice(1).join(" ") || "";
          return {
            ip: l.ip,
            type: l.prediction,
            date,
            timestamp,
            status: l.status,
            severity: String(l.severity || "info").toLowerCase()
          };
        });
        setLogs(mappedLogs);
        
        // Calculate stats
        const total = mappedLogs.length;
        const critical = mappedLogs.filter((l) => l.severity === "critical").length;
        const warning = mappedLogs.filter((l) => l.severity === "medium").length;
        const info = mappedLogs.filter((l) => l.severity === "low" || l.severity === "info").length;
        setStats({ total, critical, warning, info });
        
        setLastUpdated(new Date());
        setLoading(false);
      } catch (err) {
        console.error("Failed to load logs", err);
        setLoading(false);
      }
    };

    fetch();
    const iv = setInterval(fetch, 3000);
    return () => {
      mounted = false;
      clearInterval(iv);
    };
  }, []);

  if (!me || me.role !== "admin") {
    return (
      <div style={styles.accessDeniedContainer}>
        <div style={styles.accessDeniedCard}>
          <div style={styles.accessDeniedIcon}>🔒</div>
          <h2 style={styles.accessDeniedTitle}>Access Denied</h2>
          <p style={styles.accessDeniedText}>You don't have permission to view this page.</p>
          <p style={styles.accessDeniedSubtext}>Admin privileges required</p>
        </div>
      </div>
    );
  }

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'critical': return '#ef4444';
      case 'warning': return '#f59e0b';
      case 'info': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #030712 0%, #000000 100%)',
      padding: '24px',
      position: 'relative',
      overflow: 'auto'
    },
    bgGrid: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(34, 197, 94, 0.08) 1px, transparent 1px)',
      backgroundSize: '40px 40px',
      pointerEvents: 'none',
      zIndex: 0
    },
    content: {
      position: 'relative',
      zIndex: 1,
      maxWidth: '1400px',
      margin: '0 auto'
    },
    // Header
    header: {
      marginBottom: '32px'
    },
    title: {
      fontSize: '32px',
      fontWeight: 'bold',
      background: 'linear-gradient(90deg, #fbbf24, #f59e0b)',
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
      marginBottom: '8px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    subtitle: {
      color: '#9ca3af',
      fontSize: '14px'
    },
    // Stats Grid
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
      gap: '20px',
      marginBottom: '32px'
    },
    statCard: {
      background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.8), rgba(3, 7, 18, 0.9))',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(245, 158, 11, 0.2)',
      borderRadius: '16px',
      padding: '20px',
      transition: 'all 0.3s ease'
    },
    statHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '12px'
    },
    statTitle: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#9ca3af',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    statIcon: {
      fontSize: '24px'
    },
    statValue: {
      fontSize: '36px',
      fontWeight: 'bold',
      color: '#ffffff',
      marginBottom: '8px'
    },
    statTrend: {
      fontSize: '12px',
      color: '#22c55e',
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    // Section
    section: {
      background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.6), rgba(3, 7, 18, 0.8))',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(245, 158, 11, 0.15)',
      borderRadius: '20px',
      overflow: 'hidden',
      marginBottom: '24px'
    },
    sectionHeader: {
      padding: '20px 24px',
      borderBottom: '1px solid rgba(245, 158, 11, 0.15)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: '16px'
    },
    sectionTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    sectionBadge: {
      background: 'rgba(245, 158, 11, 0.2)',
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      color: '#fbbf24',
      fontFamily: 'monospace'
    },
    refreshInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      fontSize: '12px',
      color: '#6b7280'
    },
    refreshDot: {
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      background: '#22c55e',
      animation: 'pulse 2s ease-in-out infinite'
    },
    tableContainer: {
      overflowX: 'auto',
      padding: '0'
    },
    // Loading State
    loadingContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '60px',
      gap: '16px'
    },
    spinner: {
      width: '40px',
      height: '40px',
      border: '3px solid rgba(245, 158, 11, 0.2)',
      borderTopColor: '#f59e0b',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },
    loadingText: {
      color: '#9ca3af',
      fontSize: '14px'
    },
    // Empty State
    emptyContainer: {
      textAlign: 'center',
      padding: '60px',
      color: '#6b7280'
    },
    emptyIcon: {
      fontSize: '48px',
      marginBottom: '16px'
    },
    emptyText: {
      fontSize: '14px',
      marginBottom: '8px'
    },
    emptySubtext: {
      fontSize: '12px',
      color: '#4b5563'
    },
    // Access Denied
    accessDeniedContainer: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #030712 0%, #000000 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    },
    accessDeniedCard: {
      background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.9), rgba(3, 7, 18, 0.95))',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(239, 68, 68, 0.3)',
      borderRadius: '24px',
      padding: '48px',
      textAlign: 'center',
      maxWidth: '400px'
    },
    accessDeniedIcon: {
      fontSize: '64px',
      marginBottom: '20px'
    },
    accessDeniedTitle: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#ef4444',
      marginBottom: '12px'
    },
    accessDeniedText: {
      color: '#9ca3af',
      marginBottom: '8px'
    },
    accessDeniedSubtext: {
      fontSize: '12px',
      color: '#6b7280'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.bgGrid} />
      
      <div style={styles.content}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>
            <span>👑</span> Admin Dashboard
          </h1>
          <p style={styles.subtitle}>
            Welcome back, {me?.name || me?.email || 'Administrator'} • Real-time threat monitoring
          </p>
        </div>

        {/* Stats Cards */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statHeader}>
              <span style={styles.statTitle}>Total Attacks</span>
              <span style={styles.statIcon}>📊</span>
            </div>
            <div style={styles.statValue}>{stats.total}</div>
            <div style={styles.statTrend}>
              <span>🟢</span> Last 24 hours
            </div>
          </div>
          
          <div style={styles.statCard}>
            <div style={styles.statHeader}>
              <span style={styles.statTitle}>Critical</span>
              <span style={styles.statIcon}>🔴</span>
            </div>
            <div style={{...styles.statValue, color: '#ef4444'}}>{stats.critical}</div>
            <div style={styles.statTrend}>
              <span>⚠️</span> Immediate action required
            </div>
          </div>
          
          <div style={styles.statCard}>
            <div style={styles.statHeader}>
              <span style={styles.statTitle}>Warnings</span>
              <span style={styles.statIcon}>🟡</span>
            </div>
            <div style={{...styles.statValue, color: '#f59e0b'}}>{stats.warning}</div>
            <div style={styles.statTrend}>
              <span>📈</span> Monitor closely
            </div>
          </div>
          
          <div style={styles.statCard}>
            <div style={styles.statHeader}>
              <span style={styles.statTitle}>Info Events</span>
              <span style={styles.statIcon}>🔵</span>
            </div>
            <div style={{...styles.statValue, color: '#3b82f6'}}>{stats.info}</div>
            <div style={styles.statTrend}>
              <span>ℹ️</span> Routine activity
            </div>
          </div>
        </div>

        {/* Attack Logs Section */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <div style={styles.sectionTitle}>
              <span>🛡️</span> Attack Logs
              <span style={styles.sectionBadge}>Live Feed</span>
            </div>
            <div style={styles.refreshInfo}>
              <div style={styles.refreshDot} />
              <span>Auto-refresh every 3s</span>
              <span>•</span>
              <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
            </div>
          </div>
          
          <div style={styles.tableContainer}>
            {loading ? (
              <div style={styles.loadingContainer}>
                <div style={styles.spinner} />
                <div style={styles.loadingText}>Loading attack logs...</div>
              </div>
            ) : logs.length === 0 ? (
              <div style={styles.emptyContainer}>
                <div style={styles.emptyIcon}>🛡️</div>
                <div style={styles.emptyText}>No attack logs found</div>
                <div style={styles.emptySubtext}>Monitoring system is active and waiting for threats</div>
              </div>
            ) : (
              <AttackTable data={logs} />
            )}
          </div>
        </div>

        {/* Footer Info */}
        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '11px', color: '#4b5563' }}>
          <span>🔒 End-to-end encrypted monitoring</span>
          <span style={{ margin: '0 8px' }}>•</span>
          <span>🛡️ Real-time threat intelligence</span>
          <span style={{ margin: '0 8px' }}>•</span>
          <span>⚡ AI-powered detection</span>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .stat-card:hover {
          transform: translateY(-4px);
          border-color: rgba(245, 158, 11, 0.4);
          transition: all 0.3s ease;
        }
        
        * {
          box-sizing: border-box;
        }
      `}</style>
    </div>
  );
}

export default Dashboard;