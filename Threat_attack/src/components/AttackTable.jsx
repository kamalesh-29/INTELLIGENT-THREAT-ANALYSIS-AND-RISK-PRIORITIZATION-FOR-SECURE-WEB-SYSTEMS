function AttackTable({ data }) {
  const rows = Array.isArray(data) ? data : [];

  const severityColor = (severity = "") => {
    const s = String(severity).toLowerCase();
    if (s === "critical") return "#ef4444";
    if (s === "medium") return "#f59e0b";
    if (s === "low") return "#22c55e";
    if (s === "info") return "#3b82f6";
    return "#9ca3af";
  };

  const tableStyles = {
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      color: '#ffffff'
    },
    thead: {
      background: 'rgba(0, 0, 0, 0.4)'
    },
    th: {
      padding: '16px 12px',
      textAlign: 'left',
      fontSize: '13px',
      fontWeight: '600',
      color: '#ffd966',
      borderBottom: '1px solid rgba(255, 217, 102, 0.2)',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    td: {
      padding: '14px 12px',
      fontSize: '13px',
      color: '#ffffff',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
    },
    severityBadge: (level) => ({
      display: 'inline-block',
      padding: '4px 10px',
      borderRadius: '999px',
      textTransform: 'uppercase',
      fontSize: '11px',
      letterSpacing: '0.4px',
      fontWeight: 700,
      color: severityColor(level),
      border: `1px solid ${severityColor(level)}66`,
      background: `${severityColor(level)}1a`
    }),
    tr: {
      transition: 'background-color 0.2s ease'
    },
    trHover: {
      background: 'rgba(255, 217, 102, 0.05)'
    },
    emptyMessage: {
      padding: '40px',
      textAlign: 'center',
      color: '#9ca3af',
      fontSize: '14px'
    }
  };

  if (rows.length === 0) {
    return <div style={tableStyles.emptyMessage}>No attack logs available.</div>;
  }

  return (
    <table style={tableStyles.table}>
      <thead style={tableStyles.thead}>
        <tr>
          <th style={tableStyles.th}>IP</th>
          <th style={tableStyles.th}>Timestamp</th>
          <th style={tableStyles.th}>Date</th>
          <th style={tableStyles.th}>Type</th>
          <th style={tableStyles.th}>Severity</th>
          <th style={tableStyles.th}>Status</th>
          <th style={tableStyles.th}>Vector</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr 
            key={i} 
            style={tableStyles.tr}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 217, 102, 0.05)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <td style={tableStyles.td}>{row.ip}</td>
            <td style={tableStyles.td}>{row.timestamp ?? row.time ?? ""}</td>
            <td style={tableStyles.td}>{row.date ?? (row.time ? (row.time.split ? row.time.split(' ')[0] : '') : '')}</td>
            <td style={tableStyles.td}>{row.type}</td>
            <td style={tableStyles.td}>
              <span style={tableStyles.severityBadge(row.severity || "unknown")}>{row.severity || "unknown"}</span>
            </td>
            <td style={tableStyles.td}>{row.status}</td>
            <td style={tableStyles.td}>
              <span style={{fontSize: '11px', color: '#9ca3af', fontFamily: 'monospace'}}>
                {row.vector || 'unknown'}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default AttackTable;