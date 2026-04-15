import { useEffect, useState } from "react";
import { Ban } from "lucide-react";
import api from "../services/api";

function BlockedIPs() {
  const [blocked, setBlocked] = useState([]);
  const [clientIp, setClientIp] = useState(null);
  const [clientInfo, setClientInfo] = useState(null);
  const [ipInput, setIpInput] = useState('');
  const [reasonInput, setReasonInput] = useState('');
  const [isBlocking, setIsBlocking] = useState(false);
  const [expandedIps, setExpandedIps] = useState({});
  const [logsLoading, setLogsLoading] = useState({});
  const [logsByIp, setLogsByIp] = useState({});

  useEffect(() => {
    let mounted = true;
    const fetchBlocked = async () => {
      try {
        const data = await api.getBlocked();
        if (!mounted) return;
        setBlocked(data);
      } catch (err) {
        console.error("Failed to load blocked IPs", err);
      }
    };

    fetchBlocked();
    const interval = setInterval(fetchBlocked, 5000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  // fetch client's IP / block status
  useEffect(() => {
    let mounted = true;
    const fetchClient = async () => {
      try {
        const info = await api.checkIpStatus();
        if (!mounted) return;
        setClientIp(info.ip || null);
        setClientInfo(info || null);
      } catch (err) {
        console.error('Failed to fetch client IP status', err);
      }
    };
    fetchClient();
    return () => { mounted = false; };
  }, []);

  const toggleIpLogs = async (ip) => {
    if (expandedIps[ip]) {
      // collapse
      setExpandedIps(prev => ({ ...prev, [ip]: false }));
    } else {
      // expand and fetch logs if not already loaded
      setExpandedIps(prev => ({ ...prev, [ip]: true }));
      if (!logsByIp[ip]) {
        setLogsLoading(prev => ({ ...prev, [ip]: true }));
        try {
          const data = await api.getLogsByIp(ip, 20);
          setLogsByIp(prev => ({ ...prev, [ip]: data.logs || [] }));
        } catch (err) {
          console.error(`Failed to load logs for ${ip}`, err);
          setLogsByIp(prev => ({ ...prev, [ip]: [] }));
        } finally {
          setLogsLoading(prev => ({ ...prev, [ip]: false }));
        }
      }
    }
  };

  const getSeverityColor = (reason) => {
    const reasonLower = (reason || '').toLowerCase();
    if (reasonLower.includes('ddos') || reasonLower.includes('dos')) return '#ff6b6b';
    if (reasonLower.includes('brute') || reasonLower.includes('force')) return '#ffa500';
    if (reasonLower.includes('injection') || reasonLower.includes('sql')) return '#ff8c42';
    if (reasonLower.includes('xss')) return '#ffd93d';
    if (reasonLower.includes('malware')) return '#ff6b6b';
    return '#a0a0a0';
  };

  const formatReason = (reason) => {
    if (!reason) return 'Unknown';
    if (reason.toLowerCase() === 'ddos') return 'DDoS Attack';
    if (reason.toLowerCase() === 'dos') return 'DoS Attack';
    if (reason.toLowerCase() === 'bruteforce') return 'Brute Force Attack';
    if (reason.toLowerCase() === 'sqlinjection') return 'SQL Injection';
    if (reason.toLowerCase() === 'xss') return 'XSS Attack';
    return reason;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    try {
      // backend may return integer timestamps (seconds) or ISO strings
      let ts = dateStr;
      if (typeof ts === 'number') {
        // assume seconds
        if (ts < 1e12) ts = ts * 1000;
      } else if (/^\d+$/.test(String(ts))) {
        // numeric string
        const n = parseInt(ts, 10);
        if (n < 1e12) ts = n * 1000; else ts = n;
      }
      const date = new Date(ts);
      if (isNaN(date.getTime())) return String(dateStr);
      return date.toLocaleString();
    } catch {
      return String(dateStr);
    }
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
      maxWidth: '1200px',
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
      minWidth: '600px'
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
    ipCell: {
      fontFamily: 'monospace',
      fontWeight: '600',
      color: '#ff6b6b',
      fontSize: '13px'
    },
    reasonBadge: (color) => ({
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
    dateCell: {
      color: '#c0c0c0',
      fontWeight: '500',
      fontFamily: 'monospace',
      fontSize: '12px'
    },
    emptyContainer: {
      textAlign: 'center',
      padding: '80px',
      color: '#c0c0c0'
    },
    emptyIcon: {
      fontSize: '64px',
      marginBottom: '20px',
      opacity: 0.5
    },
    emptyText: {
      fontSize: '16px',
      fontWeight: '500',
      marginBottom: '8px'
    },
    emptySubtext: {
      fontSize: '13px',
      color: '#808080'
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
            <Ban size={38} color="#ff6b6b" style={{marginRight: 8}} /> Blocked IPs
          </h1>
          <p style={styles.subtitle}>
            Monitor and manage blocked IP addresses
          </p>
        </div>

        {/* Block IP form */}
        <div style={{margin: '16px 0', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap'}}>
          <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
            <input placeholder="IP to block" value={ipInput} onChange={(e) => setIpInput(e.target.value)} style={{padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.4)', color: '#fff', fontFamily: 'monospace'}} />
            <button onClick={() => setIpInput(clientIp || '')} style={{padding: '8px 12px', borderRadius: '8px', border: '1px solid #ff6b6b', background: 'transparent', color: '#ff6b6b'}}>Use my IP</button>
          </div>
          <input placeholder="Reason (optional)" value={reasonInput} onChange={(e) => setReasonInput(e.target.value)} style={{padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.4)', color: '#fff'}} />
          <button onClick={async () => {
            if (!ipInput) return;
            setIsBlocking(true);
            try {
              await api.blockIp(ipInput, reasonInput || 'manual');
              // refresh blocked list
              const updated = await api.getBlocked();
              setBlocked(updated);
              setIpInput(''); setReasonInput('');
            } catch (err) {
              console.error('Failed to block IP', err);
            } finally { setIsBlocking(false); }
          }} disabled={isBlocking || !ipInput} style={{padding: '8px 12px', borderRadius: '8px', border: '1px solid #ff6b6b', background: '#ff6b6b', color: '#000', fontWeight: '700'}}>Block</button>
          {clientIp && <div style={{color: '#9ca3af', fontSize: '13px', marginLeft: '8px'}}>Your IP: <span style={{fontFamily: 'monospace', color: '#fff'}}>{clientIp}</span></div>}
        </div>

        {/* Development Mode Notice */}
        <div style={{
          background: 'rgba(59, 130, 246, 0.15)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <span style={{ fontSize: '20px' }}>ℹ️</span>
          <div style={{ flex: 1 }}>
            <p style={{ color: '#60a5fa', fontSize: '14px', margin: '0 0 4px 0', fontWeight: 'bold' }}>Development Mode Active</p>
            <p style={{ color: '#93c5fd', fontSize: '12px', margin: 0 }}>
              Localhost (127.0.0.1) is exempt from IP blocking during development. Blocked IPs are shown below for reference.
            </p>
          </div>
        </div>

        {/* Stats Bar */}
        <div style={styles.statsBar}>
          <div style={styles.stat}>
            <span>📊</span>
            <span style={styles.statLabel}>Total Blocked:</span>
            <span style={styles.statValue}>{blocked.length}</span>
          </div>
          <div style={styles.stat}>
            <span>🔄</span>
            <span style={styles.statLabel}>Auto-refresh:</span>
            <span style={styles.statValue}>5s</span>
          </div>
          <div style={styles.stat}>
            <span>🛡️</span>
            <span style={styles.statLabel}>Protection:</span>
            <span style={styles.statValue}>Active</span>
          </div>
        </div>

        {/* Table Section */}
        <div style={styles.tableSection}>
          <div style={styles.tableHeader}>
            <div style={styles.tableTitle}>
              <span>🔒</span> Blocked IP List
              <span style={styles.tableBadge}>Live Blocklist</span>
            </div>
            <div style={styles.refreshInfo}>
              <div style={styles.refreshDot} />
              <span>Auto-refresh every 5s</span>
              <span>•</span>
              <span>Real-time updates</span>
            </div>
          </div>
          
          <div style={styles.tableContainer}>
            {blocked.length === 0 ? (
              <div style={styles.emptyContainer}>
                <div style={styles.emptyIcon}>🛡️</div>
                <div style={styles.emptyText}>No blocked IPs</div>
                <div style={styles.emptySubtext}>All systems are secure</div>
              </div>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>IP Address</th>
                    <th style={styles.th}>Reason</th>
                    <th style={styles.th}>Block Count</th>
                    <th style={styles.th}>Last Seen</th>
                    <th style={styles.th}></th>
                  </tr>
                </thead>
                <tbody>
                  {blocked.map((b, i) => {
                    const severityColor = getSeverityColor(b.reason);
                    const displayReason = formatReason(b.reason);
                    return (
                      <>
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
                          <td style={{...styles.td, ...styles.ipCell}}>{b.ip || '-'}</td>
                          <td style={styles.td}>
                            <span style={styles.reasonBadge(severityColor)}>
                              {displayReason}
                            </span>
                          </td>
                          <td style={{...styles.td, ...styles.dateCell}}>
                            <span style={{background: 'rgba(255, 107, 107, 0.2)', padding: '4px 8px', borderRadius: '4px', fontWeight: 'bold', color: '#ff6b6b'}}>
                              {b.block_count || 1}
                            </span>
                          </td>
                          <td style={{...styles.td, ...styles.dateCell}}>
                            {formatDate(b.last_seen)}
                          </td>
                          <td style={{...styles.td}}>
                            <div style={{display: 'flex', gap: '8px'}}>
                              <button onClick={() => toggleIpLogs(b.ip)} style={{background: 'transparent', border: '1px solid #3b82f6', color: '#3b82f6', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer'}}>
                                {expandedIps[b.ip] ? '▼ Hide' : '▶ Logs'}
                              </button>
                              <button onClick={async () => {
                                try {
                                  await api.unblockIp(b.ip);
                                  setBlocked((prev) => prev.filter(p => p.ip !== b.ip));
                                } catch (err) { console.error(err); }
                              }} style={{background: 'transparent', border: '1px solid #22c55e', color: '#22c55e', padding: '6px 10px', borderRadius: '8px'}}>Unblock</button>
                            </div>
                          </td>
                        </tr>
                        {expandedIps[b.ip] && (
                          <tr style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}>
                            <td colSpan="5" style={{ padding: '16px 20px' }}>
                              <div style={{ color: '#fff' }}>
                                <div style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '12px', color: '#3b82f6' }}>
                                  📋 Recent Attacks from {b.ip}
                                </div>
                              {logsLoading[b.ip] ? (
                                <div style={{ color: '#9ca3af', fontSize: '12px' }}>Loading attack logs...</div>
                              ) : (logsByIp[b.ip] && logsByIp[b.ip].length > 0) ? (
                                <div style={{ fontSize: '12px' }}>
                                  {logsByIp[b.ip].map((log, idx) => (
                                    <div key={idx} style={{ 
                                      margin: '8px 0', 
                                      padding: '8px 12px', 
                                      background: 'rgba(255, 107, 107, 0.1)', 
                                      borderLeft: '3px solid #ff6b6b',
                                      borderRadius: '4px'
                                    }}>
                                      <div style={{ color: '#ff6b6b', fontWeight: 'bold' }}>
                                        {log.prediction}
                                      </div>
                                      <div style={{ color: '#9ca3af', marginTop: '4px' }}>
                                        Status: {log.status} | Vector: {log.detection_vector} | Time: {formatDate(log.time)}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div style={{ color: '#9ca3af', fontSize: '12px' }}>No attack logs found for this IP</div>
                              )}
                            </div>
                          </td>
                        </tr>
                        )}
                      </>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <div style={styles.footerText}>
            🔒 Automatic IP blocking • 🛡️ Real-time threat prevention • ⚡ 24/7 Protection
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

export default BlockedIPs;