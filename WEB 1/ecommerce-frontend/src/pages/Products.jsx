import { useContext, useState } from "react";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";
import { inspectText, monitorHighFrequencyEvent } from "../utils/securityMonitor";
import { useNavigate } from "react-router-dom";



function Products() {
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const nav = useNavigate();
  const [search, setSearch] = useState("");
  const all = JSON.parse(localStorage.getItem("products")) || [];

  const handleSearchChange = (value) => {
    setSearch(value);
    inspectText(value, { field: "products_search", vector: "products.search" });
    monitorHighFrequencyEvent("products_search_input", { threshold: 35, windowMs: 6000, vector: "products" });
  };

  const handleSearchFocus = () => {
    monitorHighFrequencyEvent("products_search_focus", { threshold: 12, windowMs: 4000, vector: "products" });
  };

  const filtered = all.filter(p =>
    p.name && p.name.toLowerCase().includes(search.toLowerCase())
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
              <span style={styles.statIcon}>📦</span>
              <span style={styles.statValue}>{filtered.length}</span>
              <span style={styles.statLabel}>Products</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        {/* Hero Section */}
        <div style={styles.heroSection}>
          <h1 style={styles.heroTitle}>Our Products</h1>
          <p style={styles.heroSubtitle}>Discover our curated collection of high-quality products</p>
        </div>

        {/* Search Section */}
        <div style={styles.searchSection}>
          <div style={styles.searchContainer}>
            <div style={styles.searchWrapper}>
              <span style={styles.searchIcon}>🔍</span>
              <input
                placeholder="Search products by name..."
                onFocus={handleSearchFocus}
                onChange={(e) => handleSearchChange(e.target.value)}
                style={styles.searchInput}
              />
            </div>
            {search && (
              <div style={styles.searchInfo}>
                <span>Found {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "<strong>{search}</strong>"</span>
                <button onClick={() => handleSearchChange('')} style={styles.clearButton}>
                  Clear
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Products Grid */}
        {filtered.length === 0 ? (
          <div style={styles.emptyState}>
            <span style={styles.emptyIcon}>🔍</span>
            <h3>No products available</h3>
            <p>Products will appear here once added by the admin.</p>
          </div>
        ) : (
          <div style={styles.productsGrid}>
            {filtered.map(p => (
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
                      <span style={styles.noImageIcon}>📷</span>
                      <span>No image</span>
                    </div>
                  )}
                </div>
                
                <div style={styles.productInfo}>
                  <h3 style={styles.productName}>{p.name}</h3>
                  <div style={styles.productPrice}>
                    <span style={styles.priceSymbol}>₹</span>
                    {p.price.toLocaleString()}
                  </div>
                  
                  <button 
                    onClick={() => {
                      if (!user) {
                        return nav('/login');
                      }
                      addToCart(p);
                      alert(`Added to cart: ${p.name}`);
                      monitorHighFrequencyEvent("products_add_to_cart", { threshold: 12, windowMs: 4000, vector: "cart" });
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

        {/* Featured Section */}
        {!search && filtered.length > 0 && (
          <div style={styles.featuredSection}>
            <div style={styles.featuredHeader}>
              <span style={styles.featuredIcon}>⭐</span>
              <h3>Featured Categories</h3>
            </div>
            <div style={styles.categoriesGrid}>
              <div style={styles.categoryCard}>
                <span>💻</span>
                <span>Electronics</span>
              </div>
              <div style={styles.categoryCard}>
                <span>📱</span>
                <span>Mobiles</span>
              </div>
              <div style={styles.categoryCard}>
                <span>🎧</span>
                <span>Accessories</span>
              </div>
            </div>
          </div>
        )}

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
  heroSection: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  heroTitle: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: '0.5rem',
  },
  heroSubtitle: {
    fontSize: '0.875rem',
    color: '#666666',
  },
  searchSection: {
    marginBottom: '2rem',
  },
  searchContainer: {
    maxWidth: '500px',
    margin: '0 auto',
  },
  searchWrapper: {
    position: 'relative',
    width: '100%',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '1rem',
    color: '#9ca3af',
  },
  searchInput: {
    width: '100%',
    padding: '0.875rem 1rem 0.875rem 2.5rem',
    fontSize: '0.875rem',
    border: '1.5px solid #e5e7eb',
    borderRadius: '12px',
    backgroundColor: 'white',
    color: '#1a1a1a',
    transition: 'all 0.2s ease',
    outline: 'none',
    fontFamily: 'inherit',
  },
  searchInfo: {
    marginTop: '0.75rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.75rem',
    color: '#6b7280',
  },
  clearButton: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#f97316',
    cursor: 'pointer',
    fontSize: '0.75rem',
    textDecoration: 'underline',
    fontFamily: 'inherit',
  },
  emptyState: {
    textAlign: 'center',
    padding: '4rem 2rem',
    backgroundColor: 'white',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    marginTop: '2rem',
  },
  emptyIcon: {
    fontSize: '4rem',
    display: 'block',
    marginBottom: '1rem',
  },
  resetButton: {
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
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.5rem',
    marginTop: '1rem',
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
  noImageIcon: {
    fontSize: '2rem',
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
    marginBottom: '1rem',
  },
  priceSymbol: {
    fontSize: '0.875rem',
    marginRight: '2px',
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
  featuredSection: {
    marginTop: '3rem',
    padding: '2rem',
    backgroundColor: 'white',
    borderRadius: '20px',
    border: '1px solid #e5e7eb',
  },
  featuredHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '1rem',
  },
  featuredIcon: {
    fontSize: '1.25rem',
  },
  categoriesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '1rem',
  },
  categoryCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    padding: '1rem',
    backgroundColor: '#fef9f0',
    borderRadius: '12px',
    border: '1px solid #ffedd5',
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#f97316',
    transition: 'transform 0.2s ease',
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
  
  .search-input:focus {
    border-color: #f97316;
    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
  }
  
  .category-card:hover {
    transform: translateY(-2px);
    background-color: #fff5eb;
  }
  
  .reset-button:hover {
    background-color: #fb923c;
    transform: translateY(-2px);
  }
  
  @media (max-width: 768px) {
    .main-content {
      padding: 1rem !important;
    }
    
    .products-grid {
      grid-template-columns: 1fr !important;
    }
    
    .hero-title {
      font-size: 1.5rem !important;
    }
    
    .categories-grid {
      grid-template-columns: 1fr !important;
    }
  }
`;

document.head.appendChild(styleSheet);

export default Products;