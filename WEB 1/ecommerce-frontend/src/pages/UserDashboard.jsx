import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { inspectText, monitorHighFrequencyEvent } from "../utils/securityMonitor";

function UserDashboard() {
  const { user } = useContext(AuthContext);

  const products = JSON.parse(localStorage.getItem("products")) || [];
  const [query, setQuery] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const { addToCart } = useContext(CartContext);
  const nav = useNavigate();
  const { logout } = useContext(AuthContext);

  useEffect(() => {
    // DoS simulation: detect repeated dashboard reloads in a short window.
    monitorHighFrequencyEvent("dashboard_mount", { threshold: 5, windowMs: 20000, vector: "dashboard" });
  }, []);

  const handleLogout = () => {
    logout();
    nav('/');
  };

  const handleSearchSubmit = () => {
    setSearchTerm(query);

    inspectText(query, { field: "dashboard_search", vector: "dashboard.search" });
  };

  const handleSearchFocus = () => {
    monitorHighFrequencyEvent("dashboard_search_focus", { threshold: 12, windowMs: 5000, vector: "dashboard" });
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
          <div style={styles.userInfo}>
            <div style={styles.userAvatar}>
              <span style={styles.avatarIcon}>👤</span>
            </div>
            <div style={styles.userDetails}>
              <span style={styles.userEmail}>{user ? user.email : "Not signed in"}</span>
              <span style={styles.userRole}>Customer</span>
            </div>
            <button onClick={handleLogout} style={styles.logoutButton}>
              <span style={styles.logoutIcon}>🚪</span>
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        {/* Welcome Section */}
        <div style={styles.welcomeSection}>
          <h1 style={styles.welcomeTitle}>
            Welcome back, <span style={styles.userName}>{user ? user.name || user.email.split('@')[0] : "Guest"}!</span>
          </h1>
          <p style={styles.welcomeText}>Discover amazing products and enjoy your shopping experience</p>
        </div>

        {/* Search Section */}
        <div style={styles.searchSection}>
          <div style={styles.searchContainer}>
            <div style={styles.searchWrapper}>
              <span style={styles.searchIcon}></span>
              <input
                placeholder="Search for products by name..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  inspectText(e.target.value, { field: "dashboard_search", vector: "dashboard.input" });
                }}
                onFocus={handleSearchFocus}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSearchSubmit(); }}
                style={styles.searchInput}
              />
              <button onClick={handleSearchSubmit} style={styles.searchButton}>
                Search
              </button>
            </div>
            {searchTerm && (
              <div style={styles.searchResultsInfo}>
                <span>🔍 Showing results for: <strong>"{searchTerm}"</strong></span>
                <button onClick={() => { setSearchTerm(""); setQuery(""); }} style={styles.clearSearch}>
                  Clear
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Products Section */}
        <div style={styles.productsSection}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Available Products</h2>
            <span style={styles.productCount}>{products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())).length} products</span>
          </div>

          {products.length === 0 ? (
            <div style={styles.emptyState}>
              <span style={styles.emptyIcon}>📦</span>
              <h3>No Products Available</h3>
              <p>Products will appear here once added by the admin.</p>
            </div>
          ) : (
            <div style={styles.productsGrid}>
              {products
                .filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((p) => (
                  <div key={p.id} style={styles.productCard}>
                    <div style={styles.productImageContainer}>
                      {p.image ? (
                        <img 
                          src={p.image} 
                          alt={p.name} 
                          style={styles.productImage}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                          }}
                        />
                      ) : (
                        <div style={styles.noImage}>
                          <span>📷</span>
                          <span>No image</span>
                        </div>
                      )}
                    </div>
                    
                    <div style={styles.productInfo}>
                      <h3 style={styles.productName}>{p.name}</h3>
                      <div style={styles.productPrice}>₹ {p.price.toLocaleString()}</div>
                      {p.description && (
                        <p style={styles.productDescription}>{p.description}</p>
                      )}
                      
                      <button
                        onClick={() => {
                          if (!user) return nav('/login');
                          addToCart(p);
                          monitorHighFrequencyEvent("dashboard_add_to_cart", { threshold: 10, windowMs: 4000, vector: "cart" });
                          nav('/cart');
                        }}
                        style={styles.addToCartButton}
                      >
                        <span style={styles.cartIcon}>🛒</span>
                        Add to Cart
                        <span style={styles.buttonArrow}>→</span>
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <p>&copy; 2025 StoreHub. All rights reserved.</p>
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
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  userAvatar: {
    width: '40px',
    height: '40px',
    backgroundColor: '#f97316',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIcon: {
    fontSize: '1.2rem',
  },
  userDetails: {
    display: 'flex',
    flexDirection: 'column',
  },
  userEmail: {
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#1a1a1a',
  },
  userRole: {
    fontSize: '0.7rem',
    color: '#6b7280',
  },
  logoutButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '10px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  logoutIcon: {
    fontSize: '1rem',
  },
  mainContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
    position: 'relative',
    zIndex: 1,
  },
  welcomeSection: {
    marginBottom: '2rem',
    textAlign: 'center',
  },
  welcomeTitle: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: '0.5rem',
  },
  userName: {
    color: '#f97316',
  },
  welcomeText: {
    fontSize: '0.875rem',
    color: '#666666',
  },
  searchSection: {
    marginBottom: '2rem',
  },
  searchContainer: {
    maxWidth: '600px',
    margin: '0 auto',
  },
  searchWrapper: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    padding: '0.25rem',
    transition: 'all 0.2s ease',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    color: '#9ca3af',
    fontSize: '1rem',
  },
  searchInput: {
    flex: 1,
    padding: '0.75rem 1rem 0.75rem 2.5rem',
    fontSize: '0.875rem',
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    color: '#1a1a1a',
    fontFamily: 'inherit',
  },
  searchButton: {
    backgroundColor: '#f97316',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1.25rem',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  searchResultsInfo: {
    marginTop: '0.75rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.75rem',
    color: '#6b7280',
  },
  clearSearch: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#f97316',
    cursor: 'pointer',
    fontSize: '0.75rem',
    textDecoration: 'underline',
    fontFamily: 'inherit',
  },
  productsSection: {
    marginTop: '1rem',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  productCount: {
    fontSize: '0.875rem',
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
  },
  emptyState: {
    textAlign: 'center',
    padding: '4rem 2rem',
    backgroundColor: 'white',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
  },
  emptyIcon: {
    fontSize: '4rem',
    display: 'block',
    marginBottom: '1rem',
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.5rem',
  },
  productCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    border: '1px solid #e5e7eb',
  },
  productImageContainer: {
    width: '100%',
    height: '200px',
    overflow: 'hidden',
    backgroundColor: '#f9fafb',
  },
  productImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.3s ease',
  },
  noImage: {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
    color: '#9ca3af',
    gap: '8px',
    fontSize: '0.875rem',
  },
  productInfo: {
    padding: '1.25rem',
  },
  productName: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: '0.5rem',
  },
  productPrice: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#f97316',
    marginBottom: '0.5rem',
  },
  productDescription: {
    fontSize: '0.75rem',
    color: '#6b7280',
    lineHeight: '1.5',
    marginBottom: '1rem',
  },
  addToCartButton: {
    width: '100%',
    backgroundColor: '#f97316',
    color: 'white',
    border: 'none',
    padding: '0.625rem',
    borderRadius: '10px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: 'inherit',
  },
  cartIcon: {
    fontSize: '1rem',
  },
  buttonArrow: {
    marginLeft: '4px',
    transition: 'transform 0.2s ease',
    display: 'inline-block',
  },
  footer: {
    marginTop: '3rem',
    paddingTop: '2rem',
    borderTop: '1px solid #e5e7eb',
    textAlign: 'center',
    fontSize: '0.75rem',
    color: '#9ca3af',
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
  
  .product-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
  }
  
  .product-card:hover .product-image {
    transform: scale(1.05);
  }
  
  .add-to-cart-button:hover {
    background-color: #fb923c;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
  }
  
  .add-to-cart-button:hover .button-arrow {
    transform: translateX(4px);
  }
  
  .search-button:hover {
    background-color: #fb923c;
    transform: translateY(-1px);
  }
  
  .search-wrapper:focus-within {
    border-color: #f97316;
    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
  }
  
  .logout-button:hover {
    background-color: #fecaca;
    transform: translateY(-2px);
  }
  
  @media (max-width: 768px) {
    .main-content {
      padding: 1rem !important;
    }
    
    .header-content {
      flex-direction: column;
      align-items: stretch !important;
    }
    
    .user-info {
      justify-content: space-between;
    }
    
    .products-grid {
      grid-template-columns: 1fr !important;
    }
    
    .welcome-title {
      font-size: 1.5rem !important;
    }
  }
`;

document.head.appendChild(styleSheet);

export default UserDashboard;