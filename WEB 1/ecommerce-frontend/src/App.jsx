import AppWrapper from "./AppWrapper";
import { CartProvider } from "./context/CartContext";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { useEffect, useState } from "react";
import axios from "axios";

// Configure axios interceptor to handle blocked IPs
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response && (error.response.status === 403 || error.response.status === 404)) {
      const errorData = error.response.data || {};
      // Only treat the response as a block when the server response includes an explicit "blocked" marker
      const bodyIndicatesBlock = (
        (errorData.error && String(errorData.error).toLowerCase().includes("blocked")) ||
        (errorData.message && String(errorData.message).toLowerCase().includes("blocked")) ||
        (errorData.blocked === true)
      );

      if (bodyIndicatesBlock) {
        window.dispatchEvent(new CustomEvent('ip-blocked', { 
          detail: { 
            message: errorData.message || "Your IP has been blocked due to suspicious activity."
          } 
        }));
      }
    }
    return Promise.reject(error);
  }
);


function App() {
  const [blockModal, setBlockModal] = useState(null);
  useEffect(() => {
    const handler = (e) => {
      setBlockModal(e.detail?.message || "Your IP has been blocked due to suspicious activity.");
    };
    window.addEventListener('ip-blocked', handler);
    return () => window.removeEventListener('ip-blocked', handler);
  }, []);

  // Render normal app with IP blocking modal
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <AppWrapper />
        </BrowserRouter>
        {/* Blocked IP Modal */}
        {blockModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0,0,0,0.55)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <div style={{
              background: '#fff',
              border: '2px solid #ff6b6b',
              borderRadius: 16,
              padding: '40px 32px',
              minWidth: 340,
              boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
              textAlign: 'center',
              maxWidth: 420,
            }}>
              <div style={{ fontSize: 48, marginBottom: 16, color: '#ff6b6b' }}>⛔</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#b71c1c', marginBottom: 12 }}>Access Blocked</div>
              <div style={{ fontSize: 15, color: '#333', marginBottom: 18 }}>{blockModal}</div>
              <div style={{ fontSize: 13, color: '#888' }}>If you believe this is an error, please contact support.</div>
            </div>
          </div>
        )}
      </CartProvider>
    </AuthProvider>
  );
}

export default App;