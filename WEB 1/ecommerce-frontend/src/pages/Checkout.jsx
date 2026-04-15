import { useContext, useEffect, useState } from "react";
import { CartContext } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { ensureCsrfToken, validateCsrfToken, inspectText, monitorHighFrequencyEvent, reportSuspiciousAction } from "../utils/securityMonitor";
import { submitPayment } from "../services/api";

function Checkout() {
  const { cart, clearCart, total } = useContext(CartContext);
  const [method, setMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({ number: "", expiry: "", cvv: "", name: "" });
  const [csrfToken, setCsrfToken] = useState(() => ensureCsrfToken());
  const nav = useNavigate();

  const saveTransaction = (payment) => {
    const tx = {
      id: Date.now(),
      date: new Date().toISOString(),
      items: cart,
      total,
      payment,
    };

    const existing = JSON.parse(localStorage.getItem("transactions")) || [];
    localStorage.setItem("transactions", JSON.stringify([tx, ...existing]));
  };

  useEffect(() => {
    setCsrfToken(ensureCsrfToken());
  }, []);

  const handleUpiPay = () => {
    if (!upiId || upiId.trim().length < 3) {
      alert("Enter a valid UPI ID");
      return;
    }

    inspectText(upiId, { field: "upiId", vector: "checkout.upi" });

    const payment = { method: "UPI", upiId, amount: total };
    const storedToken = localStorage.getItem("csrf_token");
    if (!validateCsrfToken(storedToken, { vector: "checkout.upi" })) {
      alert("Security token missing. Please refresh and try again.");
      return;
    }

    // submit to server for validation (server will block suspicious/scripted attempts)
    submitPayment(payment, storedToken)
      .then((res) => {
        // success
        monitorHighFrequencyEvent("upi_payments", { threshold: 5, windowMs: 8000, vector: "checkout" });
        saveTransaction(payment);
        clearCart();
        alert("UPI Payment Successful ✅");
        nav("/transactions");
      })
      .catch((err) => {
        // Any payment failure is treated as suspicious activity
        reportSuspiciousAction("Payment Anomaly", {
          vector: "checkout.upi",
          severity: "critical",
          metadata: { method: "UPI", blocked: true, errorStatus: err?.response?.status, force: true }
        });
        alert("⚠️ ⛔ SUSPICIOUS PAYMENT ACTIVITY DETECTED!\n\nYour IP has been automatically blocked due to abnormal payment behavior.\n\nIf you believe this is an error, contact support.");
        
        // Force page reload after 2 seconds to show blocking modal
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      });
  };

  const handleCardPay = () => {
    const num = card.number.replace(/\s+/g, "");
    if (!/^\d{12,19}$/.test(num)) {
      alert("Enter a valid card number (12-19 digits)");
      return;
    }
    if (!/^\d{3,4}$/.test(card.cvv)) {
      alert("Enter a valid CVV");
      return;
    }
    const last4 = num.slice(-4);
    inspectText(`${card.name} ${card.number}`, { field: "card_data", vector: "checkout.card" });
    const payment = { method: "CARD", cardLast4: last4, amount: total };
    const storedToken = localStorage.getItem("csrf_token");
    if (!validateCsrfToken(storedToken, { vector: "checkout.card" })) {
      alert("Security token missing. Please refresh and try again.");
      return;
    }

    submitPayment(payment, storedToken)
      .then((res) => {
        monitorHighFrequencyEvent("card_payments", { threshold: 5, windowMs: 8000, vector: "checkout" });
        saveTransaction(payment);
        clearCart();
        alert("Card Payment Successful ✅");
        nav("/transactions");
      })
      .catch((err) => {
        // Any payment failure is treated as suspicious activity
        reportSuspiciousAction("Payment Anomaly", {
          vector: "checkout.card",
          severity: "critical",
          metadata: { method: "CARD", blocked: true, errorStatus: err?.response?.status, force: true }
        });
        alert("⚠️ ⛔ SUSPICIOUS PAYMENT ACTIVITY DETECTED!\n\nYour IP has been automatically blocked due to abnormal payment behavior.\n\nIf you believe this is an error, contact support.");
        
        // Force page reload after 2 seconds to show blocking modal
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      });
  };

  return (
    <div style={styles.container}>
      {/* Background Decoration */}
      <div style={styles.bgDecoration}>
        <div style={styles.bgCircle1}></div>
        <div style={styles.bgCircle2}></div>
        <div style={styles.bgCircle3}></div>
      </div>

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>🛍️</span>
            <span style={styles.logoText}>Store<span style={styles.logoAccent}>Hub</span></span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        <div style={styles.checkoutContainer}>
          {/* Order Summary Section */}
          <div style={styles.orderSummary}>
            <div style={styles.summaryHeader}>
              <h2 style={styles.summaryTitle}>Order Summary</h2>
              <span style={styles.itemCount}>{cart.length} {cart.length === 1 ? 'item' : 'items'}</span>
            </div>

            {cart.length === 0 ? (
              <div style={styles.emptyCart}>
                <span style={styles.emptyIcon}>🛒</span>
                <p>Your cart is empty</p>
                <button onClick={() => nav('/products')} style={styles.shopButton}>
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div style={styles.itemsList}>
                  {cart.map((item, idx) => (
                    <div key={idx} style={styles.summaryItem}>
                      <div style={styles.itemInfo}>
                        <span style={styles.itemQuantity}>{item.quantity || 1}×</span>
                        <span style={styles.itemName}>{item.name}</span>
                      </div>
                      <span style={styles.itemPrice}>₹ {(Number(item.price) * (item.quantity || 1)).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <div style={styles.totalSection}>
                  <div style={styles.totalRow}>
                    <span>Subtotal</span>
                    <span>₹ {total.toLocaleString()}</span>
                  </div>
                  <div style={styles.totalRow}>
                    <span>Shipping</span>
                    <span>Free</span>
                  </div>
                  <div style={styles.divider}></div>
                  <div style={styles.grandTotalRow}>
                    <span style={styles.grandTotalLabel}>Total Amount</span>
                    <span style={styles.grandTotalAmount}>₹ {total.toLocaleString()}</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Payment Section */}
          {cart.length > 0 && (
            <div style={styles.paymentSection}>
              <h2 style={styles.paymentTitle}>Payment Method</h2>
              
              {/* Payment Method Toggle */}
              <div style={styles.methodToggle}>
                <button
                  onClick={() => setMethod('upi')}
                  style={{
                    ...styles.methodButton,
                    ...(method === 'upi' ? styles.methodButtonActive : {})
                  }}
                >
                  <span style={styles.methodIcon}>📱</span>
                  UPI Payment
                </button>
                <button
                  onClick={() => setMethod('card')}
                  style={{
                    ...styles.methodButton,
                    ...(method === 'card' ? styles.methodButtonActive : {})
                  }}
                >
                  <span style={styles.methodIcon}>💳</span>
                  Card Payment
                </button>
              </div>

              {/* UPI Form */}
              {method === 'upi' && (
                <div style={styles.paymentForm}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      <span style={styles.labelIcon}>🏦</span>
                      UPI ID
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => {
                        setUpiId(e.target.value);
                        inspectText(e.target.value, { field: "upiId", vector: "checkout.upi" });
                      }}
                      placeholder="example@bank or 9876543210@upi"
                      style={styles.input}
                    />
                    <p style={styles.hint}>Enter your UPI ID to make payment</p>
                  </div>
                  <button onClick={handleUpiPay} style={styles.payButton}>
                    <span>🔐</span>
                    Pay with UPI
                    <span style={styles.buttonArrow}>→</span>
                  </button>
                </div>
              )}

              {/* Card Form */}
              {method === 'card' && (
                <div style={styles.paymentForm}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      <span style={styles.labelIcon}>💳</span>
                      Card Number
                    </label>
                    <input
                      type="text"
                      value={card.number}
                      onChange={(e) => {
                        setCard((s) => ({ ...s, number: e.target.value }));
                        inspectText(e.target.value, { field: "card_number", vector: "checkout.card" });
                      }}
                      placeholder="1234 5678 9012 3456"
                      style={styles.input}
                      maxLength="19"
                    />
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      <span style={styles.labelIcon}>👤</span>
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      value={card.name}
                      onChange={(e) => {
                        setCard((s) => ({ ...s, name: e.target.value }));
                        inspectText(e.target.value, { field: "card_name", vector: "checkout.card" });
                      }}
                      placeholder="John Doe"
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.rowGroup}>
                    <div style={styles.formGroupHalf}>
                      <label style={styles.label}>Expiry (MM/YY)</label>
                      <input
                        type="text"
                        value={card.expiry}
                        onChange={(e) => {
                          setCard((s) => ({ ...s, expiry: e.target.value }));
                          inspectText(e.target.value, { field: "card_expiry", vector: "checkout.card" });
                        }}
                        placeholder="04/26"
                        style={styles.input}
                        maxLength="5"
                      />
                    </div>
                    <div style={styles.formGroupHalf}>
                      <label style={styles.label}>CVV</label>
                      <input
                        type="password"
                        value={card.cvv}
                        onChange={(e) => {
                          setCard((s) => ({ ...s, cvv: e.target.value }));
                          inspectText(e.target.value, { field: "card_cvv", vector: "checkout.card" });
                        }}
                        placeholder="123"
                        style={styles.input}
                        maxLength="4"
                      />
                    </div>
                  </div>

                  <button onClick={handleCardPay} style={styles.payButton}>
                    <span>🔐</span>
                    Pay with Card
                    <span style={styles.buttonArrow}>→</span>
                  </button>
                </div>
              )}

              {/* Security Note */}
              <div style={styles.securityNote}>
                <span style={styles.securityIcon}>🛡️</span>
                <div>
                  <strong>Secure Payment</strong>
                  <p>Your payment information is encrypted and secure</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #fef9f0 0%, #ffffff 100%)',
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  },
  bgDecoration: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    pointerEvents: 'none',
    zIndex: 0,
  },
  bgCircle1: {
    position: 'absolute',
    top: '-20%',
    right: '-10%',
    width: '500px',
    height: '500px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1) 0%, rgba(249, 115, 22, 0.05) 100%)',
    animation: 'float 20s infinite ease-in-out',
  },
  bgCircle2: {
    position: 'absolute',
    bottom: '-20%',
    left: '-10%',
    width: '400px',
    height: '400px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.05) 0%, rgba(0, 0, 0, 0.02) 100%)',
    animation: 'float 15s infinite ease-in-out reverse',
  },
  bgCircle3: {
    position: 'absolute',
    top: '40%',
    left: '30%',
    width: '200px',
    height: '200px',
    borderRadius: '50%',
    background: 'rgba(249, 115, 22, 0.03)',
    animation: 'pulse 10s infinite ease-in-out',
  },
  header: {
    backgroundColor: 'white',
    borderBottom: '1px solid #e5e7eb',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  headerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '1rem 2rem',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '1.25rem',
    fontWeight: 'bold',
  },
  logoIcon: {
    fontSize: '1.5rem',
  },
  logoText: {
    color: '#1a1a1a',
  },
  logoAccent: {
    color: '#f97316',
  },
  mainContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
    position: 'relative',
    zIndex: 1,
  },
  checkoutContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '2rem',
  },
  orderSummary: {
    backgroundColor: 'white',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb',
    height: 'fit-content',
  },
  summaryHeader: {
    padding: '1.5rem',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: '#fafafa',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryTitle: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#1a1a1a',
    margin: 0,
  },
  itemCount: {
    fontSize: '0.875rem',
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
  },
  emptyCart: {
    textAlign: 'center',
    padding: '3rem',
  },
  emptyIcon: {
    fontSize: '3rem',
    display: 'block',
    marginBottom: '1rem',
  },
  shopButton: {
    marginTop: '1rem',
    backgroundColor: '#f97316',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    fontSize: '0.875rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  itemsList: {
    padding: '1.5rem',
    borderBottom: '1px solid #f3f4f6',
  },
  summaryItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem 0',
    borderBottom: '1px solid #f3f4f6',
  },
  itemInfo: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  itemQuantity: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#f97316',
  },
  itemName: {
    fontSize: '0.875rem',
    color: '#1a1a1a',
  },
  itemPrice: {
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#1a1a1a',
  },
  totalSection: {
    padding: '1.5rem',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.5rem 0',
    fontSize: '0.875rem',
    color: '#6b7280',
  },
  divider: {
    height: '1px',
    backgroundColor: '#e5e7eb',
    margin: '0.75rem 0',
  },
  grandTotalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.75rem 0',
  },
  grandTotalLabel: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#1a1a1a',
  },
  grandTotalAmount: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#f97316',
  },
  paymentSection: {
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '1.5rem',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb',
  },
  paymentTitle: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: '1.5rem',
  },
  methodToggle: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
  },
  methodButton: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '0.75rem',
    backgroundColor: '#f3f4f6',
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#6b7280',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  methodButtonActive: {
    backgroundColor: '#fef9f0',
    borderColor: '#f97316',
    color: '#f97316',
  },
  methodIcon: {
    fontSize: '1.1rem',
  },
  paymentForm: {
    marginBottom: '1.5rem',
  },
  formGroup: {
    marginBottom: '1.25rem',
  },
  formGroupHalf: {
    flex: 1,
    marginBottom: '1.25rem',
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#374151',
    marginBottom: '0.5rem',
  },
  labelIcon: {
    fontSize: '1rem',
  },
  input: {
    width: '100%',
    padding: '0.75rem 1rem',
    fontSize: '0.875rem',
    border: '1.5px solid #e5e7eb',
    borderRadius: '10px',
    backgroundColor: 'white',
    color: '#1a1a1a',
    transition: 'all 0.2s ease',
    outline: 'none',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  rowGroup: {
    display: 'flex',
    gap: '1rem',
  },
  hint: {
    fontSize: '0.7rem',
    color: '#9ca3af',
    marginTop: '0.25rem',
  },
  payButton: {
    width: '100%',
    backgroundColor: '#f97316',
    color: 'white',
    border: 'none',
    padding: '0.875rem',
    borderRadius: '12px',
    fontSize: '0.875rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: 'inherit',
    marginTop: '0.5rem',
  },
  buttonArrow: {
    transition: 'transform 0.2s ease',
    display: 'inline-block',
  },
  securityNote: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '1rem',
    backgroundColor: '#fef9f0',
    borderRadius: '12px',
    border: '1px solid #ffedd5',
    marginTop: '1rem',
  },
  securityIcon: {
    fontSize: '1.25rem',
  },
};

// Add CSS animations
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes float {
    0%, 100% {
      transform: translate(0, 0) rotate(0deg);
    }
    50% {
      transform: translate(20px, -20px) rotate(5deg);
    }
  }
  
  @keyframes pulse {
    0%, 100% {
      transform: scale(1);
      opacity: 0.5;
    }
    50% {
      transform: scale(1.1);
      opacity: 0.8;
    }
  }
  
  .method-button:hover {
    background-color: #e5e7eb;
    transform: translateY(-2px);
  }
  
  .pay-button:hover {
    background-color: #fb923c;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
  }
  
  .pay-button:hover .button-arrow {
    transform: translateX(4px);
  }
  
  .shop-button:hover {
    background-color: #fb923c;
    transform: translateY(-2px);
  }
  
  input:focus {
    border-color: #f97316 !important;
    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
  }
  
  @media (max-width: 768px) {
    .main-content {
      padding: 1rem !important;
    }
    
    .checkout-container {
      grid-template-columns: 1fr !important;
      gap: 1rem !important;
    }
    
    .row-group {
      flex-direction: column;
      gap: 0 !important;
    }
    
    .method-toggle {
      flex-direction: column;
    }
  }
`;

document.head.appendChild(styleSheet);

export default Checkout;