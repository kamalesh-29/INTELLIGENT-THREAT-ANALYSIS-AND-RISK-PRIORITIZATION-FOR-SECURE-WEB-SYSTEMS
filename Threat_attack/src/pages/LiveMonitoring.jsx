import { useEffect, useState } from "react";
import { SatelliteDish } from "lucide-react";
import AttackTable from "../components/AttackTable";
import api from "../services/api";

function LiveMonitoring() {
  const [data, setData] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    let mounted = true;

    // initial load
    api.getLogs().then((logs) => {
      if (!mounted) return;
      const rows = logs.map((l) => ({ ip: l.ip, type: l.prediction, time: l.time, status: l.status, severity: l.severity, vector: l.vector }));
      setData(rows.slice(0, 10));
      setLastUpdate(new Date());
    }).catch((e)=>console.warn(e));

    // subscribe to SSE stream for live updates
    const es = new EventSource("http://localhost:5000/stream");
    
    es.onopen = () => {
      if (mounted) setConnectionStatus("connected");
    };
    
    es.onmessage = (ev) => {
      try {
        const log = JSON.parse(ev.data);
        const row = { ip: log.ip, type: log.prediction, time: log.time, status: log.status, severity: log.severity, vector: log.vector };
        setData((prev) => [row, ...prev].slice(0, 10));
        setLastUpdate(new Date());
        if (mounted) setConnectionStatus("connected");
      } catch (err) {
        console.error("SSE parse error", err);
      }
    };
    
    es.onerror = () => {
      if (mounted) setConnectionStatus("error");
      es.close();
    };

    return () => {
      mounted = false;
      try { es.close(); } catch (e) {}
    };
  }, []);

  const getConnectionColor = () => {
    switch(connectionStatus) {
      case "connected": return "#6bcf7f";
      case "connecting": return "#ffa500";
      case "error": return "#ff6b6b";
      default: return "#9ca3af";
    }
  };

  const getConnectionText = () => {
    switch(connectionStatus) {
      case "connected": return "● LIVE";
      case "connecting": return "● CONNECTING";
      case "error": return "● DISCONNECTED";
      default: return "● UNKNOWN";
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
      maxWidth: '1400px',
      margin: '0 auto'
    },
    header: {
      marginBottom: '32px'
    },
    title: {
      fontSize: '32px',
      fontWeight: 'bold',
      background: 'linear-gradient(135deg, #ffffff 0%, #22c55e 100%)',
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
      border: '1px solid rgba(34, 197, 94, 0.2)',
      flexWrap: 'wrap'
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
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#22c55e',
      fontFamily: 'monospace'
    },
    connectionStatus: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '4px 12px',
      background: `rgba(${connectionStatus === 'connected' ? '107, 207, 127' : connectionStatus === 'connecting' ? '255, 165, 0' : '255, 107, 107'}, 0.1)`,
      borderRadius: '20px',
      border: `1px solid ${getConnectionColor()}40`
    },
    connectionDot: {
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      background: getConnectionColor(),
      animation: connectionStatus === 'connected' ? 'pulse 2s ease-in-out infinite' : 'none'
    },
    connectionText: {
      fontSize: '12px',
      fontWeight: '600',
      color: getConnectionColor(),
      fontFamily: 'monospace'
    },
    tableSection: {
      background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.8), rgba(3, 7, 18, 0.9))',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(34, 197, 94, 0.2)',
      borderRadius: '20px',
      overflow: 'hidden'
    },
    tableHeader: {
      padding: '20px 24px',
      borderBottom: '1px solid rgba(34, 197, 94, 0.15)',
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
      background: 'rgba(34, 197, 94, 0.2)',
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '11px',
      color: '#22c55e',
      fontFamily: 'monospace',
      fontWeight: '500',
      animation: connectionStatus === 'connected' ? 'pulse 1s ease-in-out infinite' : 'none'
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
      background: '#22c55e',
      animation: 'pulse 2s ease-in-out infinite'
    },
    streamInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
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
    },
    liveIndicator: {
      display: 'inline-block',
      marginLeft: '8px',
      fontSize: '12px',
      fontWeight: 'normal'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.bgGrid} />
      
      <div style={styles.content}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>
            <SatelliteDish size={38} color="#6bcf7f" style={{marginRight: 8}} /> Live Monitoring
            <span style={styles.liveIndicator}>
              <span style={styles.connectionDot} />
            </span>
          </h1>
          <p style={styles.subtitle}>
            Real-time attack detection and monitoring
          </p>
        </div>

        {/* Stats Bar */}
        <div style={styles.statsBar}>
          <div style={styles.stat}>
            <span>📊</span>
            <span style={styles.statLabel}>Active Threats:</span>
            <span style={styles.statValue}>{data.filter(d => d.status === 'Blocked').length}</span>
          </div>
          <div style={styles.stat}>
            <span>🕐</span>
            <span style={styles.statLabel}>Last Update:</span>
            <span style={styles.statValue}>{lastUpdate.toLocaleTimeString()}</span>
          </div>
          <div style={styles.stat}>
            <span>📈</span>
            <span style={styles.statLabel}>Total Events:</span>
            <span style={styles.statValue}>{data.length}</span>
          </div>
          <div style={styles.stat}>
            <div style={styles.connectionStatus}>
              <div style={styles.connectionDot} />
              <span style={styles.connectionText}>{getConnectionText()}</span>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div style={styles.tableSection}>
          <div style={styles.tableHeader}>
            <div style={styles.tableTitle}>
              <span>⚡</span> Live Attack Feed
              <span style={styles.tableBadge}>
                {connectionStatus === 'connected' ? '● STREAMING' : '● WAITING'}
              </span>
            </div>
            <div style={styles.refreshInfo}>
              <div style={styles.streamInfo}>
                <div style={styles.refreshDot} />
                <span>Real-time SSE stream</span>
              </div>
              <span>•</span>
              <span>Auto-updates</span>
              <span>•</span>
              <span>Live feed</span>
            </div>
          </div>
          
          <AttackTable data={data} />
        </div>

        {/* Live Monitoring Info */}
        <div style={{
          marginTop: '24px',
          padding: '16px',
          background: 'rgba(34, 197, 94, 0.05)',
          border: '1px solid rgba(34, 197, 94, 0.2)',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '20px' }}>🔔</span>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#22c55e' }}>Live Streaming Active</div>
              <div style={{ fontSize: '11px', color: '#9ca3af' }}>New attacks appear in real-time</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ fontSize: '11px', color: '#6b7280' }}>
              <span>📡 SSE Endpoint: </span>
              <span style={{ fontFamily: 'monospace', color: '#22c55e' }}>localhost:5000/stream</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <div style={styles.footerText}>
            🔄 Real-time SSE stream • 🛡️ Live threat detection • ⚡ Sub-second updates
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

export default LiveMonitoring;