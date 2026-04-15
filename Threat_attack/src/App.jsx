import AppRoutes from "./routes/AppRoutes";
import { useEffect, useState } from "react";
import * as api from "./services/api";

// Wrap global fetch to detect server-side block responses and emit 'ip-blocked' events
try {
  const _origFetch = window.fetch;
  window.fetch = async (...args) => {
    const res = await _origFetch(...args);
    try {
      if (res && (res.status === 403 || res.status === 404)) {
        const clone = res.clone();
        let body = null;
        try { body = await clone.json(); } catch (e) { body = null; }
        const bodyIndicatesBlock = (
          (body && body.error && String(body.error).toLowerCase().includes("blocked")) ||
          (body && body.message && String(body.message).toLowerCase().includes("blocked")) ||
          (body && body.blocked === true)
        );
        if (bodyIndicatesBlock) {
          window.dispatchEvent(new CustomEvent('ip-blocked', { detail: { message: (body && body.message) || 'Your IP has been blocked due to suspicious activity.' } }));
        }
      }
    } catch (e) {
      // ignore
    }
    return res;
  };
} catch (e) {
  // ignore if window.fetch not available
}

function App() {
  const [ipBlocked, setIpBlocked] = useState(null); // null = checking, true = blocked, false = not blocked
  const [blockMessage, setBlockMessage] = useState("Checking access status...");
  const [loadError, setLoadError] = useState(null);
  const [autoBlockToast, setAutoBlockToast] = useState(null);

  useEffect(() => {
    // Listen for IP blocked events from API responses
    const handleIpBlocked = (event) => {
      setIpBlocked(true);
      setBlockMessage(event.detail.message);
      // show transient toast for UX feedback
      setAutoBlockToast(event.detail.message || 'You have been blocked');
      setTimeout(() => setAutoBlockToast(null), 6000);
    };

    

    window.addEventListener('ip-blocked', handleIpBlocked);
    return () => window.removeEventListener('ip-blocked', handleIpBlocked);
  }, []);

  useEffect(() => {
    const checkIpStatus = async () => {
      try {
        // First, check if server is healthy using fetch
        try {
          const h = await fetch("http://localhost:5000/check-health");
          if (!h.ok) throw new Error(`health check failed: ${h.status}`);
        } catch (healthErr) {
          console.error("Server health check failed:", healthErr && healthErr.message ? healthErr.message : healthErr);
          throw new Error("Server not responding");
        }

        // Then check IP status using the api function
        const data = await api.checkIpStatus();
        
        if (data && data.blocked === true) {
          setIpBlocked(true);
          setBlockMessage(data.message);
        } else if (data && data.blocked === false) {
          setIpBlocked(false);
          setBlockMessage(data.message);
        }
        setLoadError(null);
      } catch (err) {
        console.error("Check IP Status Error:", err.message);
        
        setLoadError({
          title: "Cannot Connect to Server",
          message: "The server at localhost:5000 is not responding. Please ensure the backend server is running.",
          icon: "🔌"
        });
      }
    };

    checkIpStatus();
    // Re-check every 3 seconds to detect when admin unblocks
    const interval = setInterval(checkIpStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  // Show connection error screen
  if (loadError) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
        fontFamily: "Arial, sans-serif",
        padding: "20px"
      }}>
        <div style={{
          background: "white",
          padding: "40px",
          borderRadius: "12px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          textAlign: "center",
          maxWidth: "450px"
        }}>
          <div style={{ fontSize: "56px", marginBottom: "20px" }}>{loadError.icon}</div>
          <h2 style={{ color: "#d32f2f", marginBottom: "16px", fontSize: "24px", fontWeight: "bold" }}>
            {loadError.title}
          </h2>
          <p style={{ color: "#666", fontSize: "16px", marginBottom: "20px", lineHeight: "1.6" }}>
            {loadError.message}
          </p>
          <button 
            onClick={() => window.location.reload()}
            style={{
              background: "#2196F3",
              color: "white",
              border: "none",
              padding: "12px 24px",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "bold"
            }}
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  // Show blocking modal if blocked
  if (ipBlocked === true) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        fontFamily: "Arial, sans-serif",
        padding: "20px"
      }}>
        <div style={{
          background: "white",
          padding: "40px",
          borderRadius: "12px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          textAlign: "center",
          maxWidth: "450px",
          animation: "slideIn 0.3s ease-out"
        }}>
          <style>{`
            @keyframes slideIn {
              from { opacity: 0; transform: translateY(-20px); }
              to { opacity: 1; transform: translateY(0); }
            }
          `}</style>
          
          <div style={{ fontSize: "56px", marginBottom: "20px" }}>🚫</div>
          
          <h2 style={{ 
            color: "#d32f2f", 
            marginBottom: "16px", 
            fontSize: "24px",
            fontWeight: "bold"
          }}>
            Access Blocked
          </h2>
          
          <p style={{ 
            color: "#666", 
            fontSize: "16px", 
            marginBottom: "16px",
            lineHeight: "1.6"
          }}>
            {blockMessage}
          </p>
          
          <div style={{
            background: "#f5f5f5",
            padding: "16px",
            borderRadius: "8px",
            marginBottom: "20px",
            fontSize: "14px",
            color: "#555"
          }}>
            <p style={{ margin: "0 0 8px 0" }}>
              ⏱️ <strong>Auto-checking for unblock status...</strong>
            </p>
            <p style={{ margin: "0", color: "#999" }}>
              Your access will be restored automatically when admin unblocsk your IP.
            </p>
          </div>
          
          <div style={{
            background: "#e3f2fd",
            padding: "12px",
            borderRadius: "8px",
            fontSize: "13px",
            color: "#1976d2",
            border: "1px solid #90caf9"
          }}>
            📞 Contact support or wait for admin approval to restore access.
          </div>

          <div style={{
            marginTop: "24px",
            display: "flex",
            justifyContent: "center",
            gap: "8px",
            fontSize: "12px",
            color: "#999"
          }}>
            <span>●</span>
            <span>Checking status...</span>
          </div>
        </div>
      </div>
    );
  }

  // Show loading while checking
  if (ipBlocked === null) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        fontFamily: "Arial, sans-serif"
      }}>
        <div style={{
          textAlign: "center",
          color: "white"
        }}>
          <div style={{
            fontSize: "32px",
            marginBottom: "16px",
            animation: "pulse 1.5s infinite"
          }}>
            ⏳
          </div>
          <style>{`
            @keyframes pulse {
              0%, 100% { opacity: 1; }
              50% { opacity: 0.5; }
            }
          `}</style>
          <p style={{ fontSize: "16px" }}>Checking access status...</p>
        </div>
      </div>
    );
  }

  // Render normal app if not blocked
  return (
    <>
      <AppRoutes />
      {autoBlockToast && (
        <div style={{
          position: 'fixed',
          right: 20,
          top: 20,
          zIndex: 9999,
          minWidth: 280,
          background: 'rgba(17,24,39,0.95)',
          color: '#fff',
          padding: '12px 16px',
          borderRadius: 8,
          boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          border: '1px solid rgba(255,255,255,0.04)'
        }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Access Blocked</div>
          <div style={{ fontSize: 13, color: '#fca5a5' }}>{autoBlockToast}</div>
        </div>
      )}
    </>
  );
}

export default App;