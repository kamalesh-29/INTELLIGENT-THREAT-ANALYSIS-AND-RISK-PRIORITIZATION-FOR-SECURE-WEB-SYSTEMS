import { useEffect, useState } from "react";
import { ipBlockingService } from "../services/ipBlockingService";

export default function BlockedIPs() {
  const [blocked, setBlocked] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unblockingIp, setUnblockingIp] = useState(null);
  const [toast, setToast] = useState(null);

  const loadBlockedIPs = async () => {
    setLoading(true);
    try {
      const data = await ipBlockingService.getBlockedIPs();
      setBlocked(data || []);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBlockedIPs();
    // Reload blocked IPs every 5 seconds to show real-time updates
    const interval = setInterval(loadBlockedIPs, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleUnblock = async (ip) => {
    setUnblockingIp(ip);
    try {
      await ipBlockingService.unblockIP(ip);
      setToast({ type: "success", message: `IP ${ip} unblocked successfully!` });
      // Remove from list immediately
      setBlocked((prev) => prev.filter((b) => b.ip !== ip));
      setTimeout(() => setToast(null), 3000);
    } catch (e) {
      setToast({ type: "error", message: `Failed to unblock ${ip}: ${String(e)}` });
      setTimeout(() => setToast(null), 3000);
    } finally {
      setUnblockingIp(null);
    }
  };

  return (
    <div>
      <h1 style={{fontSize: '1.5rem', fontWeight: 700}}>Blocked IPs</h1>
      <p style={{color: '#6b7280'}}>IPs that were blocked due to detected threats.</p>

      {toast && (
        <div
          style={{
            padding: "12px 16px",
            marginBottom: "16px",
            borderRadius: "6px",
            fontSize: "14px",
            fontWeight: 600,
            backgroundColor: toast.type === "success" ? "#d1fae5" : "#fee2e2",
            color: toast.type === "success" ? "#065f46" : "#991b1b",
            border: `1px solid ${toast.type === "success" ? "#6ee7b7" : "#fca5a5"}`,
          }}
        >
          {toast.message}
        </div>
      )}

      {loading ? (
        <p>Loading…</p>
      ) : error ? (
        <div style={{color: 'red'}}>{error}</div>
      ) : blocked.length === 0 ? (
        <div style={{marginTop: '1rem'}}>No blocked IPs</div>
      ) : (
        <div style={{marginTop: '1rem', overflowX: 'auto'}}>
          <table style={{width: '100%', borderCollapse: 'collapse'}}>
            <thead>
              <tr style={{textAlign: 'left', borderBottom: '1px solid #e5e7eb'}}>
                <th style={{padding: '0.75rem'}}>IP</th>
                <th style={{padding: '0.75rem'}}>Reason</th>
                <th style={{padding: '0.75rem'}}>First Seen</th>
                <th style={{padding: '0.75rem'}}>Last Seen</th>
                <th style={{padding: '0.75rem'}}>Blocked Until</th>
                <th style={{padding: '0.75rem'}}>Count</th>
                <th style={{padding: '0.75rem'}}>Action</th>
              </tr>
            </thead>
            <tbody>
              {blocked.map((b) => (
                <tr key={b.ip} style={{borderBottom: '1px solid #f3f4f6'}}>
                  <td style={{padding: '0.75rem'}}>{b.ip}</td>
                  <td style={{padding: '0.75rem'}}>{b.reason}</td>
                  <td style={{padding: '0.75rem'}}>{b.first_seen ? new Date(b.first_seen * 1000).toLocaleString() : '-'}</td>
                  <td style={{padding: '0.75rem'}}>{b.last_seen ? new Date(b.last_seen * 1000).toLocaleString() : '-'}</td>
                  <td style={{padding: '0.75rem'}}>{b.blocked_until ? new Date(b.blocked_until * 1000).toLocaleString() : 'Permanent'}</td>
                  <td style={{padding: '0.75rem'}}>{b.block_count}</td>
                  <td style={{padding: '0.75rem'}}>
                    <button
                      onClick={() => handleUnblock(b.ip)}
                      disabled={unblockingIp === b.ip}
                      style={{
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: 600,
                        border: 'none',
                        borderRadius: '4px',
                        backgroundColor: unblockingIp === b.ip ? '#d1d5db' : '#10b981',
                        color: 'white',
                        cursor: unblockingIp === b.ip ? 'not-allowed' : 'pointer',
                        transition: 'background-color 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        if (unblockingIp !== b.ip) e.target.style.backgroundColor = '#059669';
                      }}
                      onMouseLeave={(e) => {
                        if (unblockingIp !== b.ip) e.target.style.backgroundColor = '#10b981';
                      }}
                    >
                      {unblockingIp === b.ip ? 'Unblocking...' : 'Unblock'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
