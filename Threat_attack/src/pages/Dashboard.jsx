import { useEffect, useState } from "react";
import { BarChart2 } from "lucide-react";
import Card from "../components/Card";
import AttackTable from "../components/AttackTable";
import { PieChart, Pie, Cell, Tooltip, Legend, LineChart, Line, XAxis, YAxis } from "recharts";
import api from "../services/api";

function Dashboard() {
  const [stats, setStats] = useState({ total_requests: 0, blocked_attacks: 0, safe_requests: 0 });
  const [logs, setLogs] = useState([]);
  const [pieData, setPieData] = useState([]);

  useEffect(() => {
    let mounted = true;

    const fetch = async () => {
      try {
        const s = await api.getStats();
        if (mounted) setStats(s);
      } catch (e) {
        console.warn("Failed to load stats", e);
      }

      try {
        const l = await api.getLogs();
        if (!mounted) return;
        // Map all relevant fields for display, including vector and payload
        const mapped = l.map((it) => {
          const parts = (it.time || "").split(" ");
          const date = parts[0] || "";
          const timestamp = parts[1] || parts.slice(1).join(" ") || "";
          return {
            ip: it.ip,
            type: it.prediction,
            date,
            timestamp,
            status: it.status,
            severity: it.severity || "info",
            vector: it.vector || '',
            payload: it.payload || '',
            metadata: it.metadata || {},
          };
        });
        setLogs(mapped.slice(0, 10));

        const counts = {};
        l.forEach((it) => { counts[it.prediction] = (counts[it.prediction] || 0) + 1; });
        setPieData(Object.keys(counts).map(k => ({ name: k, value: counts[k] })));
      } catch (e) {
        console.warn("Failed to load logs", e);
      }
    };

    fetch();
    const iv = setInterval(fetch, 4000);
    return () => { mounted = false; clearInterval(iv); };
  }, []);

  const lineData = Array.from({ length: 6 }).map((_, i) => ({ hour: String(i), attacks: Math.floor(Math.random() * 10) }));

  const ATTACK_COLOR_MAP = {
    'Brute Force': '#22c55e',
    'SQL Injection': '#ef4444',
    'XSS': '#f59e0b',
    'Command Injection': '#8b5cf6',
    'Directory Traversal': '#06b6d4',
    'DoS': '#ff6b6b',
    'Normal': '#3b82f6'
  };

  // gradient pairs (start, end) for nicer multi-colour gradient slices
  const ATTACK_GRADIENTS = {
    'Brute Force': ['#16a34a', '#86efac'],
    'SQL Injection': ['#dc2626', '#fca5a5'],
    'XSS': ['#d97706', '#ffd580'],
    'Command Injection': ['#7c3aed', '#c4b5fd'],
    'Directory Traversal': ['#0891b2', '#67e8f9'],
    'DoS': ['#ef4444', '#ffb4b4'],
    'Normal': ['#2563eb', '#93c5fd'],
    'CSRF': ['#a21caf', '#f5d0fe']
  };

  const DEFAULT_GRADIENT = ['#9ca3af', '#e5e7eb'];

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
      background: 'linear-gradient(135deg, #ffffff 0%, #ffd966 100%)',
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
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '24px',
      marginBottom: '32px'
    },
    chartsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '24px',
      marginBottom: '32px'
    },
    chartCard: {
      background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.95), rgba(3, 7, 18, 0.98))',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 217, 102, 0.2)',
      borderRadius: '20px',
      padding: '24px',
      transition: 'all 0.3s ease'
    },
    chartTitle: {
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#ffd966',
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    chartContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '250px'
    },
    tableSection: {
      background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.8), rgba(3, 7, 18, 0.9))',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 217, 102, 0.15)',
      borderRadius: '20px',
      overflow: 'hidden',
      padding: '0'
    },
    tableContent: {
      padding: '0'
    },
    tableHeader: {
      padding: '20px 24px',
      borderBottom: '1px solid rgba(255, 217, 102, 0.15)',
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
      background: 'rgba(255, 217, 102, 0.2)',
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '11px',
      color: '#ffd966',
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
      background: '#22c55e',
      animation: 'pulse 2s ease-in-out infinite'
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
            <BarChart2 size={38} color="#ffd966" style={{marginRight: 8}} /> Overview
          </h1>
          <p style={styles.subtitle}>
            Real-time security monitoring dashboard
          </p>
        </div>

        {/* Stats Cards */}
        <div style={styles.statsGrid}>
          <Card title="Total Requests" value={stats.total_requests} />
          <Card title="Blocked Attacks" value={stats.blocked_attacks} />
          <Card title="Safe Requests" value={stats.safe_requests} />
          <Card title="Attack Types" value={pieData.length} />
        </div>

        {/* Charts Section */}
        <div style={styles.chartsGrid}>
          {/* Pie Chart */}
          <div style={styles.chartCard}>
            <div style={styles.chartTitle}>
              <span>🥧</span> Attack Distribution
            </div>
            <div style={styles.chartContainer}>
              <PieChart width={300} height={200}>
                {/* define SVG gradients for each slice */}
                <defs>
                  {(pieData || []).map((entry, idx) => {
                    const pair = ATTACK_GRADIENTS[entry.name] || DEFAULT_GRADIENT;
                    const start = pair[0];
                    const end = pair[1];
                    return (
                      <linearGradient id={`grad-${idx}`} key={`grad-${idx}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={start} />
                        <stop offset="100%" stopColor={end} />
                      </linearGradient>
                    );
                  })}
                </defs>
                <Pie 
                  data={pieData.length ? pieData : [{name: 'None', value: 1}]} 
                  dataKey="value" 
                  stroke="#ffffff"
                  strokeWidth={2}
                >
                  {(pieData || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`url(#grad-${index})`} />
                  ))}
                </Pie>
                <Legend verticalAlign="bottom" wrapperStyle={{ color: '#ffd966' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1f2937', 
                    border: '1px solid #ffd966',
                    borderRadius: '8px',
                    color: '#ffffff'
                  }}
                />
              </PieChart>
            </div>
          </div>

          {/* Line Chart */}
          <div style={styles.chartCard}>
            <div style={styles.chartTitle}>
              <span>📈</span> Recent Attack Pattern
            </div>
            <div style={styles.chartContainer}>
              <LineChart width={400} height={200} data={lineData}>
                <XAxis 
                  dataKey="hour" 
                  stroke="#ffd966"
                  tick={{ fill: '#ffd966', fontSize: 12 }}
                />
                <YAxis 
                  stroke="#ffd966"
                  tick={{ fill: '#ffd966', fontSize: 12 }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1f2937', 
                    border: '1px solid #ffd966',
                    borderRadius: '8px',
                    color: '#ffffff'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="attacks" 
                  stroke="#ffd966" 
                  strokeWidth={2}
                  dot={{ fill: '#ffd966', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#ffd966' }}
                />
              </LineChart>
            </div>
          </div>
        </div>

        {/* Attack Table Section */}
        <div style={styles.tableSection}>
          <div style={styles.tableHeader}>
            <div style={styles.tableTitle}>
              <span>🛡️</span> Recent Attack Logs
              <span style={styles.tableBadge}>Last 10 Entries</span>
            </div>
            <div style={styles.refreshInfo}>
              <div style={styles.refreshDot} />
              <span>Auto-refresh every 4s</span>
              <span>•</span>
              <span>Live Feed</span>
            </div>
          </div>
          
          <div style={{ padding: '24px', overflowX: 'auto' }}>
            <AttackTable data={logs} />
          </div>
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <div style={styles.footerText}>
            🔒 End-to-end encrypted monitoring • 🛡️ Real-time threat intelligence • ⚡ AI-powered detection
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
        
        /* Recharts tooltip customization */
        .recharts-tooltip-wrapper {
          z-index: 1000;
        }
        
        .recharts-default-tooltip {
          background-color: rgba(31, 41, 55, 0.95) !important;
          border: 1px solid #ffd966 !important;
          border-radius: 8px !important;
          color: #ffffff !important;
        }
      `}</style>
    </div>
  );
}

export default Dashboard;