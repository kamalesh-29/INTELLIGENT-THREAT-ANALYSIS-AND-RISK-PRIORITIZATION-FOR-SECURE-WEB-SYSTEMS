import { useEffect, useState } from "react";

function Checkouts() {
  const [txs, setTxs] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("transactions")) || [];
    setTxs(stored);
  }, []);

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
              <span style={styles.statLabel}>Total Orders</span>
            </div>
            <div style={styles.statBadge}>
              <span style={styles.statIcon}>💰</span>
              <span style={styles.statValue}>₹ {txs.reduce((sum, t) => sum + t.total, 0).toLocaleString()}</span>
              <span style={styles.statLabel}>Revenue</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        <div style={styles.pageHeader}>
          <h1 style={styles.title}>Checkout Details</h1>
          <p style={styles.subtitle}>Manage and track all customer orders</p>
        </div>

        {txs.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyCard}>
              <span style={styles.emptyIcon}>📋</span>
              <h3 style={styles.emptyTitle}>No Checkout Records</h3>
              <p style={styles.emptyText}>Checkout records will appear here once customers complete their purchases.</p>
            </div>
          </div>
        ) : (
          <>
            {/* Search and Filter Bar */}
            <div style={styles.actionsBar}>
              <div style={styles.searchWrapper}>
                <span style={styles.searchIcon}>🔍</span>
                <input 
                  type="text" 
                  placeholder="Search by Order ID..." 
                  style={styles.searchInput}
                  onChange={(e) => {
                    const searchTerm = e.target.value.toLowerCase();
                    const rows = document.querySelectorAll('.transaction-row');
                    rows.forEach(row => {
                      const id = row.getAttribute('data-id');
                      if (id && id.includes(searchTerm)) {
                        row.style.display = '';
                      } else if (!searchTerm) {
                        row.style.display = '';
                      } else {
                        row.style.display = 'none';
                      }
                    });
                  }}
                />
              </div>
              <div style={styles.exportButtons}>
                <button style={styles.exportButton} onClick={() => {
                  const csv = [
                    ['Order ID', 'Date', 'Items', 'Total (₹)'],
                    ...txs.map(t => [t.id, new Date(t.date).toLocaleString(), t.items.length, t.total])
                  ].map(row => row.join(',')).join('\n');
                  const blob = new Blob([csv], { type: 'text/csv' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'checkouts.csv';
                  a.click();
                  URL.revokeObjectURL(url);
                }}>
                  📊 Export CSV
                </button>
              </div>
            </div>

            {/* Table */}
            <div style={styles.tableContainer}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.tableHeader}>
                    <th style={{...styles.th, width: '100px'}}>Order ID</th>
                    <th style={{...styles.th, width: '200px'}}>Date & Time</th>
                    <th style={{...styles.th, width: '100px'}}>Items</th>
                    <th style={{...styles.th, width: '150px'}}>Total Amount</th>
                    <th style={{...styles.th, width: '100px'}}>Status</th>
                   </tr>
                </thead>
                <tbody>
                  {txs.map((t) => (
                    <tr key={t.id} className="transaction-row" data-id={t.id.toString()} style={styles.tableRow}>
                      <td style={styles.td}>
                        <div style={styles.orderId}>
                          <span style={styles.hashIcon}>#</span>
                          {t.id}
                        </div>
                      </td>
                      <td style={styles.td}>
                        <div style={styles.dateCell}>
                          <span style={styles.calendarIcon}>📅</span>
                          {new Date(t.date).toLocaleDateString()}
                          <span style={styles.timeText}>
                            {new Date(t.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </td>
                      <td style={styles.td}>
                        <div style={styles.itemsCell}>
                          <span style={styles.itemsIcon}>📦</span>
                          <span style={styles.itemsCount}>{t.items.length}</span>
                          <span style={styles.itemsLabel}>{t.items.length === 1 ? 'item' : 'items'}</span>
                          <details style={styles.itemsDetails}>
                            <summary style={styles.itemsSummary}>View</summary>
                            <div style={styles.itemsTooltip}>
                              {t.items.map((it, i) => (
                                <div key={i} style={styles.tooltipItem}>
                                  • {it.name} - ₹{it.price}
                                </div>
                              ))}
                            </div>
                          </details>
                        </div>
                      </td>
                      <td style={styles.td}>
                        <div style={styles.totalCell}>
                          <span style={styles.currencySymbol}>₹</span>
                          <span style={styles.totalAmount}>{t.total.toLocaleString()}</span>
                        </div>
                      </td>
                      <td style={styles.td}>
                        <div style={styles.statusBadge}>
                          <span style={styles.statusIcon}>✅</span>
                          Completed
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div style={styles.pagination}>
              <div style={styles.paginationInfo}>
                Showing {txs.length} {txs.length === 1 ? 'order' : 'orders'}
              </div>
            </div>

            {/* Summary Cards */}
            <div style={styles.summaryCards}>
              <div style={styles.summaryCard}>
                <span style={styles.summaryIcon}>📦</span>
                <div>
                  <div style={styles.summaryValue}>{txs.reduce((sum, t) => sum + t.items.length, 0)}</div>
                  <div style={styles.summaryLabel}>Total Items Sold</div>
                </div>
              </div>
              <div style={styles.summaryCard}>
                <span style={styles.summaryIcon}>💵</span>
                <div>
                  <div style={styles.summaryValue}>₹ {txs.reduce((sum, t) => sum + t.total, 0).toLocaleString()}</div>
                  <div style={styles.summaryLabel}>Total Revenue</div>
                </div>
              </div>
              <div style={styles.summaryCard}>
                <span style={styles.summaryIcon}>📊</span>
                <div>
                  <div style={styles.summaryValue}>{txs.length}</div>
                  <div style={styles.summaryLabel}>Total Orders</div>
                </div>
              </div>
              <div style={styles.summaryCard}>
                <span style={styles.summaryIcon}>⭐</span>
                <div>
                  <div style={styles.summaryValue}>
                    {txs.length > 0 ? Math.round(txs.reduce((sum, t) => sum + t.total, 0) / txs.length).toLocaleString() : 0}
                  </div>
                  <div style={styles.summaryLabel}>Average Order Value</div>
                </div>
              </div>
            </div>
          </>
        )}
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
  emptyState: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '400px',
  },
  emptyCard: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'white',
    borderRadius: '24px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    maxWidth: '400px',
  },
  emptyIcon: {
    fontSize: '4rem',
    display: 'block',
    marginBottom: '1rem',
  },
  emptyTitle: {
    fontSize: '1.25rem',
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: '0.5rem',
  },
  emptyText: {
    fontSize: '0.875rem',
    color: '#6b7280',
  },
  actionsBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  searchWrapper: {
    position: 'relative',
    flex: 1,
    maxWidth: '300px',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '0.875rem',
    color: '#9ca3af',
  },
  searchInput: {
    width: '100%',
    padding: '0.625rem 1rem 0.625rem 2.5rem',
    fontSize: '0.875rem',
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    backgroundColor: 'white',
    color: '#1a1a1a',
    transition: 'all 0.2s ease',
    outline: 'none',
    fontFamily: 'inherit',
  },
  exportButtons: {
    display: 'flex',
    gap: '0.5rem',
  },
  exportButton: {
    backgroundColor: '#f3f4f6',
    color: '#374151',
    border: '1px solid #e5e7eb',
    padding: '0.625rem 1rem',
    borderRadius: '10px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontFamily: 'inherit',
  },
  tableContainer: {
    backgroundColor: 'white',
    borderRadius: '16px',
    overflow: 'auto',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: '600px',
  },
  tableHeader: {
    backgroundColor: '#fafafa',
    borderBottom: '1px solid #e5e7eb',
  },
  th: {
    textAlign: 'left',
    padding: '1rem',
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#374151',
    borderBottom: '1px solid #e5e7eb',
  },
  tableRow: {
    borderBottom: '1px solid #f3f4f6',
    transition: 'background-color 0.2s ease',
  },
  td: {
    padding: '1rem',
    fontSize: '0.875rem',
    color: '#1a1a1a',
    borderBottom: '1px solid #f3f4f6',
  },
  orderId: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontFamily: 'monospace',
    fontWeight: '500',
  },
  hashIcon: {
    color: '#f97316',
  },
  dateCell: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  calendarIcon: {
    fontSize: '0.75rem',
    marginRight: '4px',
  },
  timeText: {
    fontSize: '0.7rem',
    color: '#9ca3af',
  },
  itemsCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
  },
  itemsIcon: {
    fontSize: '0.875rem',
  },
  itemsCount: {
    fontWeight: '600',
    color: '#f97316',
  },
  itemsLabel: {
    fontSize: '0.75rem',
    color: '#6b7280',
  },
  itemsDetails: {
    position: 'relative',
    display: 'inline-block',
  },
  itemsSummary: {
    cursor: 'pointer',
    color: '#f97316',
    fontSize: '0.7rem',
    textDecoration: 'underline',
    listStyle: 'none',
  },
  itemsTooltip: {
    position: 'absolute',
    top: '100%',
    left: 0,
    backgroundColor: 'white',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '0.5rem',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    zIndex: 10,
    minWidth: '200px',
    display: 'none',
  },
  tooltipItem: {
    fontSize: '0.75rem',
    padding: '0.25rem 0',
    color: '#374151',
  },
  totalCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  currencySymbol: {
    fontSize: '0.75rem',
    color: '#f97316',
  },
  totalAmount: {
    fontWeight: '600',
    color: '#1a1a1a',
  },
  statusBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '0.25rem 0.5rem',
    backgroundColor: '#f0fdf4',
    borderRadius: '20px',
    fontSize: '0.7rem',
    fontWeight: '500',
    color: '#166534',
    width: 'fit-content',
  },
  statusIcon: {
    fontSize: '0.7rem',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: '1.5rem',
    padding: '1rem',
  },
  paginationInfo: {
    fontSize: '0.875rem',
    color: '#6b7280',
  },
  summaryCards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginTop: '2rem',
  },
  summaryCard: {
    backgroundColor: 'white',
    padding: '1rem',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    transition: 'transform 0.2s ease',
  },
  summaryIcon: {
    fontSize: '1.5rem',
  },
  summaryValue: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#f97316',
  },
  summaryLabel: {
    fontSize: '0.7rem',
    color: '#6b7280',
  },
};

// Add CSS animations and hover effects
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
  
  .transaction-row:hover {
    background-color: #fef9f0;
    cursor: pointer;
  }
  
  .export-button:hover {
    background-color: #e5e7eb;
    border-color: #f97316;
    transform: translateY(-2px);
  }
  
  .search-input:focus {
    border-color: #f97316;
    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
  }
  
  .summary-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
  
  details[open] .items-tooltip {
    display: block;
  }
  
  summary::-webkit-details-marker {
    display: none;
  }
  
  @media (max-width: 768px) {
    .main-content {
      padding: 1rem !important;
    }
    
    .actions-bar {
      flex-direction: column;
      align-items: stretch !important;
    }
    
    .search-wrapper {
      max-width: 100% !important;
    }
    
    .summary-cards {
      grid-template-columns: 1fr !important;
    }
  }
`;

document.head.appendChild(styleSheet);

export default Checkouts;