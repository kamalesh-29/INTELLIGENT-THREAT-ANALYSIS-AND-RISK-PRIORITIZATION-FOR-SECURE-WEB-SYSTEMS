import { useState, useEffect } from "react";
import { AlertTriangle } from "lucide-react";

function InvalidCreds() {
  const logs = [
    { user: "admin", time: "10:00", status: "Failed" },
    { user: "user1", time: "11:00", status: "Failed" }
  ];
  
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getStatusColor = (status) => {
    if (status === "Failed") return '#ff6b6b';
    if (status === "Success") return '#6bcf7f';
    if (status === "Warning") return '#ffa500';
    return '#a0a0a0';
  };

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0a 0%, #000000 100%)',
      padding: '32px',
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
      maxWidth: '1000px',
      margin: '0 auto'
    },
    header: {
      marginBottom: '32px'
    },
    title: {
      fontSize: '32px',
      fontWeight: 'bold',
      background: 'linear-gradient(135deg, #ffffff 0%, #ff6b6b 100%)',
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
    statsBar: {
      display: 'flex',
      gap: '20px',
      marginBottom: '24px',
      padding: '16px 20px',
      background: 'rgba(17, 24, 39, 0.6)',
      backdropFilter: 'blur(10px)',
      borderRadius: '16px',
      border: '1px solid rgba(255, 107, 107, 0.2)'
    },
    stat: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    statLabel: {
      fontSize: '13px',
      color: '#9ca3af'
    },
    statValue: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#ff6b6b',
      fontFamily: 'monospace'
    },
    tableSection: {
      background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.8), rgba(3, 7, 18, 0.9))',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 107, 107, 0.2)',
      borderRadius: '20px',
      overflow: 'hidden'
    },
    tableHeader: {
      padding: '20px 24px',
      borderBottom: '1px solid rgba(255, 107, 107, 0.15)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: '16px',
      background: 'rgba(0,0,0,0.3)'
    },
    tableTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    tableBadge: {
      background: 'rgba(255, 107, 107, 0.2)',
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '11px',
      color: '#ff6b6b',
      fontFamily: 'monospace',
      fontWeight: '500'
    },
    refreshInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      fontSize: '12px',
      color: '#9ca3af',
      background: 'rgba(0,0,0,0.4)',
      padding: '8px 16px',
      borderRadius: '12px'
    },
    refreshDot: {
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      background: '#ff6b6b',
      animation: 'pulse 2s ease-in-out infinite'
    },
    tableContainer: {
      overflowX: 'auto'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      fontSize: '14px',
      minWidth: '500px'
    },
    th: {
      textAlign: 'left',
      padding: '16px 20px',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      color: '#ff6b6b',
      fontWeight: '700',
      fontSize: '13px',
      textTransform: 'uppercase',
      letterSpacing: '1px',
      borderBottom: '2px solid rgba(255, 107, 107, 0.3)',
      fontFamily: 'monospace'
    },
    td: {
      padding: '14px 20px',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      color: '#ffffff',
      fontWeight: '500'
    },
    userCell: {
      fontFamily: 'monospace',
      fontWeight: '600',
      color: '#ffd966',
      fontSize: '13px'
    },
    timeCell: {
      color: '#c0c0c0',
      fontWeight: '500',
      fontFamily: 'monospace',
      fontSize: '12px'
    },
    statusBadge: (color) => ({
      display: 'inline-block',
      padding: '6px 14px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '600',
      backgroundColor: `${color}20`,
      color: color,
      border: `1px solid ${color}60`,
      fontFamily: 'monospace'
    }),
    warningBox: {
      marginTop: '24px',
      padding: '16px 20px',
      background: 'rgba(255, 107, 107, 0.1)',
      border: '1px solid rgba(255, 107, 107, 0.3)',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    warningIcon: {
      fontSize: '24px'
    },
    warningText: {
      fontSize: '13px',
      color: '#ff6b6b',
      flex: 1
    },
    warningTitle: {
      fontWeight: 'bold',
      marginBottom: '4px'
    },
    footer: {
      marginTop: '32px',
      paddingTop: '24px',
      borderTop: '1px solid rgba(255,255,255,0.05)',
      textAlign: 'center'
    },
    footerText: {
      fontSize: '11px',
      color: '#6b7280',
      marginBottom: '8px'
    },
    windowsNote: {
      fontSize: '10px',
      color: '#4b5563',
      marginTop: '12px',
      letterSpacing: '0.5px'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.bgGrid} />
      
      <div style={styles.content}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>
            <AlertTriangle size={38} color="#ff6b6b" style={{marginRight: 8}} /> Invalid Login Attempts
          </h1>
          <p style={styles.subtitle}>
            Monitor failed authentication attempts
          </p>
        </div>

        {/* Stats Bar */}
        <div style={styles.statsBar}>
          <div style={styles.stat}>
            <span>📊</span>
            <span style={styles.statLabel}>Total Failed:</span>
            <span style={styles.statValue}>{logs.length}</span>
          </div>
          <div style={styles.stat}>
            <span>🕐</span>
            <span style={styles.statLabel}>Last Updated:</span>
            <span style={styles.statValue}>{currentTime.toLocaleTimeString()}</span>
          </div>
          <div style={styles.stat}>
            <span>🔒</span>
            <span style={styles.statLabel}>Security:</span>
            <span style={styles.statValue}>Monitoring</span>
          </div>
        </div>

        {/* Table Section */}
        <div style={styles.tableSection}>
          <div style={styles.tableHeader}>
            <div style={styles.tableTitle}>
              <span>🚫</span> Failed Login Records
              <span style={styles.tableBadge}>Security Alert</span>
            </div>
            <div style={styles.refreshInfo}>
              <div style={styles.refreshDot} />
              <span>Live monitoring</span>
              <span>•</span>
              <span>Real-time updates</span>
            </div>
          </div>
          
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>User</th>
                  <th style={styles.th}>Time</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l, i) => {
                  const statusColor = getStatusColor(l.status);
                  return (
                    <tr 
                      key={i}
                      style={{
                        transition: 'background 0.2s ease',
                        backgroundColor: i % 2 === 0 ? 'rgba(255, 255, 255, 0.02)' : 'transparent'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 107, 107, 0.08)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = i % 2 === 0 ? 'rgba(255, 255, 255, 0.02)' : 'transparent';
                      }}
                    >
                      <td style={{...styles.td, ...styles.userCell}}>{l.user} </td>
                      <td style={{...styles.td, ...styles.timeCell}}>{l.time} </td>
                      <td style={styles.td}>
                        <span style={styles.statusBadge(statusColor)}>
                          {l.status === 'Failed' ? '🔴 FAILED' : l.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Warning Box */}
        <div style={styles.warningBox}>
          <div style={styles.warningIcon}>⚠️</div>
          <div style={styles.warningText}>
            <div style={styles.warningTitle}>Security Notice</div>
            <div>Multiple failed login attempts detected. Accounts may be locked after 5 failed attempts.</div>
          </div>
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <div style={styles.footerText}>
            🔒 Failed attempt monitoring • 🛡️ Account protection enabled • ⚡ Real-time alerts
          </div>
          <div style={styles.windowsNote}>
            Activate Windows • Go to Settings to activate Windows
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        * {
          box-sizing: border-box;
        }
      `}</style>
    </div>
  );
}

export default InvalidCreds;