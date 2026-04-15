import { BarChart2, ShieldAlert, ShieldCheck, Target, AlertTriangle, Info, TrendingUp, RefreshCw } from "lucide-react";

function Card({ title, value, loading = false }) {
  const getIcon = (title) => {
    const titleLower = (title || '').toLowerCase();
    if (titleLower.includes('total') || titleLower.includes('requests')) return <BarChart2 size={28} color="#ffd966" />;
    if (titleLower.includes('blocked') || titleLower.includes('attack')) return <ShieldAlert size={28} color="#ff6b6b" />;
    if (titleLower.includes('safe')) return <ShieldCheck size={28} color="#6bcf7f" />;
    if (titleLower.includes('type')) return <Target size={28} color="#ffa500" />;
    if (titleLower.includes('critical')) return <AlertTriangle size={28} color="#ff6b6b" />;
    if (titleLower.includes('warning')) return <AlertTriangle size={28} color="#ffa500" />;
    if (titleLower.includes('info')) return <Info size={28} color="#3b82f6" />;
    return <TrendingUp size={28} color="#22c55e" />;
  };

  const getColor = (title) => {
    const titleLower = (title || '').toLowerCase();
    if (titleLower.includes('total') || titleLower.includes('requests')) return '#ffd966';
    if (titleLower.includes('blocked') || titleLower.includes('attack')) return '#ff6b6b';
    if (titleLower.includes('safe')) return '#6bcf7f';
    if (titleLower.includes('type')) return '#ffa500';
    if (titleLower.includes('critical')) return '#ff6b6b';
    if (titleLower.includes('warning')) return '#ffa500';
    if (titleLower.includes('info')) return '#3b82f6';
    return '#22c55e';
  };

  const getTrend = (title) => {
    const titleLower = (title || '').toLowerCase();
    if (titleLower.includes('blocked') || titleLower.includes('attack')) return '↑ 12%';
    if (titleLower.includes('safe')) return '↑ 8%';
    if (titleLower.includes('total')) return '↑ 5%';
    return '↗ Active';
  };

  const getTrendColor = (title) => {
    const titleLower = (title || '').toLowerCase();
    if (titleLower.includes('blocked') || titleLower.includes('attack')) return '#ff6b6b';
    if (titleLower.includes('safe')) return '#6bcf7f';
    return '#22c55e';
  };

  const styles = {
    card: {
      background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.95), rgba(3, 7, 18, 0.98))',
      backdropFilter: 'blur(10px)',
      border: `1px solid ${getColor(title)}40`,
      borderRadius: '20px',
      padding: '24px',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      position: 'relative',
      overflow: 'hidden',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      minWidth: '180px'
    },
    glow: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: '3px',
      background: `linear-gradient(90deg, transparent, ${getColor(title)}, transparent)`,
      animation: 'slide 3s ease-in-out infinite'
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '16px'
    },
    title: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#9ca3af',
      textTransform: 'uppercase',
      letterSpacing: '1px',
      margin: 0
    },
    icon: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '28px',
      filter: 'drop-shadow(0 0 4px rgba(34, 197, 94, 0.3))'
    },
    valueContainer: {
      marginBottom: '12px'
    },
    value: {
      fontSize: '42px',
      fontWeight: 'bold',
      color: getColor(title),
      fontFamily: 'monospace',
      letterSpacing: '-1px',
      margin: 0,
      lineHeight: 1.2
    },
    skeleton: {
      height: '42px',
      background: 'linear-gradient(90deg, rgba(34, 197, 94, 0.1), rgba(34, 197, 94, 0.2), rgba(34, 197, 94, 0.1))',
      backgroundSize: '200% 100%',
      borderRadius: '8px',
      animation: 'shimmer 1.5s infinite'
    },
    trend: {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      paddingTop: '12px',
      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      marginTop: 'auto'
    },
    trendIcon: {
      fontSize: '12px',
      color: getTrendColor(title)
    },
    trendText: {
      fontSize: '11px',
      fontWeight: '500',
      color: getTrendColor(title)
    },
    trendLabel: {
      fontSize: '10px',
      color: '#6b7280',
      marginLeft: 'auto'
    },
    overlay: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: '40px',
      background: `linear-gradient(0deg, ${getColor(title)}08, transparent)`,
      pointerEvents: 'none'
    }
  };

  return (
    <div
      style={styles.card}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-5px)';
        e.currentTarget.style.boxShadow = `0 20px 30px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px ${getColor(title)}40`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={styles.glow} />
      <div style={styles.header}>
        <h2 style={styles.title}>{title}</h2>
        <span style={styles.icon}>{getIcon(title)}</span>
      </div>
      <div style={styles.valueContainer}>
        {loading ? (
          <div style={styles.skeleton} />
        ) : (
          <div style={styles.value}>{value}</div>
        )}
      </div>
      <div style={styles.trend}>
        <span style={styles.trendIcon}>
          {getTrend(title).includes('↑') ? <TrendingUp size={14} color={getTrendColor(title)} /> : <RefreshCw size={14} color={getTrendColor(title)} />}
        </span>
        <span style={styles.trendText}>{getTrend(title)}</span>
        <span style={styles.trendLabel}>vs last hour</span>
      </div>
      <div style={styles.overlay} />
      
      <style>{`
        @keyframes slide {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        
        @keyframes shimmer {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }
      `}</style>
    </div>
  );
}

export default Card;