import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ipBlockingService } from "./services/ipBlockingService";
import AppRoutes from "./routes/AppRoutes";

/**
 * AppWrapper component handles IP blocking checks and redirects
 * This component sits inside BrowserRouter and ensures proper routing
 */
export default function AppWrapper() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isChecking, setIsChecking] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    const checkIpAndRedirect = async () => {
      try {
        // Skip check if already on IP blocked page
        if (location.pathname === "/ip-blocked") {
          setIsChecking(false);
          return;
        }

        // Check if server is healthy
        try {
          await fetch("http://localhost:5000/check-health", {
            method: "GET",
            timeout: 3000,
          });
        } catch (healthErr) {
          console.error("Server health check failed:", healthErr.message);
          setLoadError({
            title: "Cannot Connect to Server",
            message: "The server at localhost:5000 is not responding. Please ensure the backend server is running.",
            icon: "🔌",
          });
          setIsChecking(false);
          return;
        }

        // Check IP status
        const data = await ipBlockingService.checkIPStatus();

        if (data && data.blocked === true) {
          // Redirect to IP blocked page
          navigate("/ip-blocked", { replace: true });
        } else {
          // IP is not blocked, allow access
          setLoadError(null);
          setIsChecking(false);
        }
      } catch (err) {
        console.error("Error checking IP status:", err);
        setLoadError({
          title: "Connection Error",
          message: "Failed to check IP status. Please try again.",
          icon: "⚠️",
        });
        setIsChecking(false);
      }
    };

    checkIpAndRedirect();
  }, [navigate, location.pathname]);

  // Show loading while checking
  if (isChecking && location.pathname !== "/ip-blocked") {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ textAlign: "center", color: "white" }}>
          <div
            style={{
              fontSize: "32px",
              marginBottom: "16px",
              animation: "pulse 1.5s infinite",
            }}
          >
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

  // Show connection error if server is not responding
  if (loadError && location.pathname !== "/ip-blocked") {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
          fontFamily: "Arial, sans-serif",
          padding: "20px",
        }}
      >
        <div
          style={{
            background: "white",
            padding: "40px",
            borderRadius: "12px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            textAlign: "center",
            maxWidth: "450px",
          }}
        >
          <div style={{ fontSize: "56px", marginBottom: "20px" }}>
            {loadError.icon}
          </div>
          <h2
            style={{
              color: "#d32f2f",
              marginBottom: "16px",
              fontSize: "24px",
              fontWeight: "bold",
            }}
          >
            {loadError.title}
          </h2>
          <p
            style={{
              color: "#666",
              fontSize: "16px",
              marginBottom: "20px",
              lineHeight: "1.6",
            }}
          >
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
              fontWeight: "bold",
            }}
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  // Render app routes normally
  return <AppRoutes />;
}
