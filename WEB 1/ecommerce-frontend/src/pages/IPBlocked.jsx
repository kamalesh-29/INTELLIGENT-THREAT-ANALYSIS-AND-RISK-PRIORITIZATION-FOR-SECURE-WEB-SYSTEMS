import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ipBlockingService } from "../services/ipBlockingService";
import "../components/styles/IPBlocked.css";

export default function IPBlocked() {
  const navigate = useNavigate();
  const [ipInfo, setIpInfo] = useState(null);
  const [isChecking, setIsChecking] = useState(true);
  const [isUnblocked, setIsUnblocked] = useState(false);

  useEffect(() => {
    const checkAndMonitorIP = async () => {
      try {
        const status = await ipBlockingService.checkIPStatus();
        setIpInfo(status);

        // If unblocked, redirect to home after a delay
        if (!status.blocked) {
          setIsUnblocked(true);
          setTimeout(() => {
            navigate("/");
          }, 2000);
        }
      } catch (error) {
        console.error("Error checking IP:", error);
      } finally {
        setIsChecking(false);
      }
    };

    checkAndMonitorIP();

    // Re-check IP status every 3 seconds to detect if it gets unblocked
    const interval = setInterval(checkAndMonitorIP, 3000);

    return () => clearInterval(interval);
  }, [navigate]);

  if (isUnblocked) {
    return (
      <div className="ip-blocked-container">
        <div className="ip-unblocked-content">
          <div className="success-icon">✓</div>
          <h1>Access Restored</h1>
          <p>Your IP has been unblocked. Redirecting to home...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ip-blocked-container">
      {isChecking ? (
        <div className="checking-content">
          <div className="spinner"></div>
          <p>Checking access status...</p>
        </div>
      ) : ipInfo?.blocked ? (
        <div className="error-border">
          <div className="error-content">
            <div className="error-icon">⛔</div>
            <h1>404 - Access Denied</h1>
            <p className="error-message">
              Your IP address has been temporarily blocked due to suspicious activity detected on our platform.
            </p>

            <div className="ip-details">
              <div className="detail-item">
                <span className="label">Your IP:</span>
                <span className="value">{ipInfo?.ip}</span>
              </div>
              {ipInfo?.is_localhost && (
                <div className="detail-item development-mode">
                  <span className="label">Mode:</span>
                  <span className="value">Development (Localhost)</span>
                </div>
              )}
            </div>

            <div className="info-section">
              <h3>Why was I blocked?</h3>
              <ul>
                <li>Multiple failed login attempts</li>
                <li>SQL injection attempt detected</li>
                <li>Brute force attack detected</li>
                <li>Suspicious activity pattern</li>
                <li>CSRF attack attempt</li>
              </ul>
            </div>

            <div className="action-section">
              <h3>What can I do?</h3>
              <p>
                If you believe this is a mistake, please contact our support team at{" "}
                <strong>support@example.com</strong> with your IP address for assistance.
              </p>
              <p className="waiting-text">
                An admin can unblock your IP. The page will automatically refresh when your access is restored.
              </p>
              <div className="status-indicator">
                <span className="pulse"></span>
                <span>Checking for unblock...</span>
              </div>
            </div>

            <div className="security-notice">
              <strong>🔒 Security Notice:</strong> This blocking is in place to protect our platform and users from
              malicious attacks. If you continue to see this message, please refrain from suspicious activities.
            </div>
          </div>
        </div>
      ) : (
        <div className="checking-content">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      )}
    </div>
  );
}
