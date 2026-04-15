import { useEffect, useState } from "react";

function Transactions() {
  const [txs, setTxs] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("transactions")) || [];
    setTxs(stored);
  }, []);

  if (txs.length === 0) return (
    <div style={styles.emptyContainer}>
      <div style={styles.emptyCard}>
        <div style={styles.emptyIcon}>💰</div>
        <h2 style={styles.emptyTitle}>No Transactions Yet</h2>
        <p style={styles.emptyText}>Your transaction history will appear here once you make a purchase.</p>
        <button style={styles.shopButton} onClick={() => window.location.href = '/'}>
          Start Shopping
        </button>
      </div>
    </div>
  );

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
          <div style={styles.headerStats}>
            <div style={styles.statBadge}>
              <span style={styles.statIcon}>📊</span>
              <span style={styles.statValue}>{txs.length}</span>
              <span style={styles.statLabel}>Transactions</span>
            </div>
            <div style={styles.statBadge}>
              <span style={styles.statIcon}>💰</span>
              <span style={styles.statValue}>₹ {txs.reduce((sum, t) => sum + t.total, 0).toLocaleString()}</span>
              <span style={styles.statLabel}>Total Spent</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        <div style={styles.pageHeader}>
          <h1 style={styles.title}>Transaction History</h1>
          <p style={styles.subtitle}>View all your past orders and purchases</p>
        </div>

        <div style={styles.transactionsGrid}>
          {txs.map((t) => (
            <div key={t.id} style={styles.transactionCard}>
              {/* Card Header */}
              <div style={styles.cardHeader}>
                <div style={styles.orderInfo}>
                  <span style={styles.orderIcon}>🧾</span>
                  <div>
                    <div style={styles.orderId}>Order #{t.id}</div>
                    <div style={styles.orderDate}>
                      {new Date(t.date).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
                <div style={styles.totalAmount}>
                  <span style={styles.totalLabel}>Total</span>
                  <span style={styles.totalValue}>₹ {t.total.toLocaleString()}</span>
                </div>
              </div>

              {/* Card Body */}
              <div style={styles.cardBody}>
                <div style={styles.itemsSummary}>
                  <span style={styles.itemsIcon}>📦</span>
                  <span style={styles.itemsCount}>{t.items.length} {t.items.length === 1 ? 'item' : 'items'}</span>
                </div>

                {/* Collapsible Items Details */}
                <details style={styles.details}>
                  <summary style={styles.summary}>
                    <span style={styles.summaryIcon}>🔽</span>
                    View Order Details
                  </summary>
                  <div style={styles.itemsList}>
                    {t.items.map((it, i) => (
                      <div key={i} style={styles.itemRow}>
                        <div style={styles.itemInfo}>
                          <span style={styles.itemBullet}>•</span>
                          <span style={styles.itemName}>{it.name}</span>
                        </div>
                        <span style={styles.itemPrice}>₹ {it.price.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </details>
              </div>

              {/* Card Footer */}
              <div style={styles.cardFooter}>
                <div style={styles.statusBadge}>
                  <span style={styles.statusIcon}>✅</span>
                  Completed
                </div>
                <button 
                  style={styles.downloadButton}
                  onClick={() => {
                    // Create invoice data
                    const invoice = {
                      orderId: t.id,
                      date: t.date,
                      items: t.items,
                      total: t.total
                    };
                    console.log('Download invoice:', invoice);
                    alert(`Invoice for Order #${t.id} would be downloaded here`);
                  }}
                >
                  <span>📄</span> Download Invoice
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Note */}
        <div style={styles.footerNote}>
          <span style={styles.noteIcon}>ℹ️</span>
          <p>Showing all {txs.length} transactions. Invoices can be downloaded for each order.</p>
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
  emptyContainer: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #fef9f0 0%, #ffffff 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  emptyCard: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'white',
    borderRadius: '32px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    maxWidth: '400px',
    animation: 'slideUp 0.6s ease-out',
  },
  emptyIcon: {
    fontSize: '4rem',
    display: 'block',
    marginBottom: '1rem',
  },
  emptyTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: '0.5rem',
  },
  emptyText: {
    fontSize: '0.875rem',
    color: '#666666',
    marginBottom: '1.5rem',
  },
  shopButton: {
    backgroundColor: '#f97316',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '12px',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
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
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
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
  headerStats: {
    display: 'flex',
    gap: '1rem',
  },
  statBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#fef9f0',
    padding: '0.5rem 1rem',
    borderRadius: '12px',
    border: '1px solid #ffedd5',
  },
  statIcon: {
    fontSize: '1rem',
  },
  statValue: {
    fontSize: '1rem',
    fontWeight: 'bold',
    color: '#f97316',
  },
  statLabel: {
    fontSize: '0.75rem',
    color: '#666',
  },
  mainContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
    position: 'relative',
    zIndex: 1,
  },
  pageHeader: {
    marginBottom: '2rem',
    textAlign: 'center',
  },
  title: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: '0.5rem',
  },
  subtitle: {
    fontSize: '0.875rem',
    color: '#666666',
  },
  transactionsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  transactionCard: {
    backgroundColor: 'white',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    border: '1px solid #e5e7eb',
    animation: 'slideUp 0.5s ease-out',
  },
  cardHeader: {
    padding: '1.5rem',
    backgroundColor: '#fafafa',
    borderBottom: '1px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  orderInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  orderIcon: {
    fontSize: '1.5rem',
  },
  orderId: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#1a1a1a',
  },
  orderDate: {
    fontSize: '0.75rem',
    color: '#6b7280',
    marginTop: '2px',
  },
  totalAmount: {
    textAlign: 'right',
  },
  totalLabel: {
    fontSize: '0.7rem',
    color: '#6b7280',
    display: 'block',
  },
  totalValue: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#f97316',
  },
  cardBody: {
    padding: '1.5rem',
  },
  itemsSummary: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '1rem',
    padding: '0.5rem',
    backgroundColor: '#f9fafb',
    borderRadius: '8px',
    width: 'fit-content',
  },
  itemsIcon: {
    fontSize: '1rem',
  },
  itemsCount: {
    fontSize: '0.875rem',
    color: '#374151',
    fontWeight: '500',
  },
  details: {
    marginTop: '0.5rem',
  },
  summary: {
    cursor: 'pointer',
    padding: '0.5rem',
    borderRadius: '8px',
    transition: 'background-color 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.875rem',
    color: '#f97316',
    fontWeight: '500',
    listStyle: 'none',
  },
  summaryIcon: {
    fontSize: '0.75rem',
  },
  itemsList: {
    marginTop: '1rem',
    paddingLeft: '1rem',
    borderLeft: '2px solid #f97316',
  },
  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.5rem 0',
    borderBottom: '1px solid #f3f4f6',
  },
  itemInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  itemBullet: {
    color: '#f97316',
    fontWeight: 'bold',
  },
  itemName: {
    fontSize: '0.875rem',
    color: '#374151',
  },
  itemPrice: {
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#1a1a1a',
  },
  cardFooter: {
    padding: '1rem 1.5rem',
    backgroundColor: '#fafafa',
    borderTop: '1px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  statusBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '0.25rem 0.75rem',
    backgroundColor: '#f0fdf4',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: '500',
    color: '#166534',
  },
  statusIcon: {
    fontSize: '0.75rem',
  },
  downloadButton: {
    backgroundColor: 'transparent',
    color: '#f97316',
    border: '1px solid #f97316',
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    fontSize: '0.8rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontFamily: 'inherit',
  },
  footerNote: {
    marginTop: '2rem',
    padding: '1rem',
    backgroundColor: '#fef9f0',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    justifyContent: 'center',
    fontSize: '0.75rem',
    color: '#92400e',
  },
  noteIcon: {
    fontSize: '1rem',
  },
};

// Add CSS animations
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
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
  
  summary::-webkit-details-marker {
    display: none;
  }
  
  .transaction-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
  }
  
  .download-button:hover {
    background-color: #f97316;
    color: white;
    transform: translateY(-2px);
  }
  
  .shop-button:hover {
    background-color: #fb923c;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
  }
  
  summary:hover {
    background-color: #fef9f0;
  }
  
  @media (max-width: 768px) {
    .main-content {
      padding: 1rem !important;
    }
    
    .card-header {
      flex-direction: column;
      align-items: flex-start !important;
    }
    
    .total-amount {
      text-align: left !important;
    }
    
    .card-footer {
      flex-direction: column;
      align-items: stretch !important;
    }
    
    .header-stats {
      flex-direction: column;
      width: 100%;
    }
  }
`;

document.head.appendChild(styleSheet);

export default Transactions;