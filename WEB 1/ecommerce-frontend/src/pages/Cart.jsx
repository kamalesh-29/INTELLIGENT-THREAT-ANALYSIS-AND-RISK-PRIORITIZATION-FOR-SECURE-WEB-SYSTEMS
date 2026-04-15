import { useContext, useEffect } from "react";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Cart() {
  const { cart, removeFromCart, updateQuantity, total } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const nav = useNavigate();

  useEffect(() => {
    if (!user) nav('/login');
  }, [user]);

  if (!user) return null;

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
              <span style={styles.statIcon}>🛒</span>
              <span style={styles.statValue}>{cart.length}</span>
              <span style={styles.statLabel}>{cart.length === 1 ? 'Item' : 'Items'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        <div style={styles.cartContainer}>
          <div style={styles.cartHeader}>
            <h1 style={styles.cartTitle}>Shopping Cart</h1>
            <p style={styles.cartSubtitle}>Review and manage your items</p>
          </div>

          {cart.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>🛒</div>
              <h3 style={styles.emptyTitle}>Your cart is empty</h3>
              <p style={styles.emptyText}>Looks like you haven't added any items to your cart yet.</p>
              <button onClick={() => nav('/products')} style={styles.shopButton}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              <div style={styles.cartContent}>
                {/* Cart Items Header */}
                <div style={styles.itemsHeader}>
                  <div style={styles.headerProduct}>Product</div>
                  <div style={styles.headerQuantity}>Quantity</div>
                  <div style={styles.headerTotal}>Total</div>
                  <div style={styles.headerAction}></div>
                </div>

                {/* Cart Items */}
                <div style={styles.itemsList}>
                  {cart.map((item, i) => (
                    <div key={item.cartKey || item.id || i} style={styles.cartItem}>
                      <div style={styles.productInfo}>
                        <div style={styles.productImageWrapper}>
                          {item.image ? (
                            <img 
                              src={item.image} 
                              alt={item.name} 
                              style={styles.productImage}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'https://via.placeholder.com/100x80?text=No+Image';
                              }}
                            />
                          ) : (
                            <div style={styles.noImage}>
                              <span>📷</span>
                            </div>
                          )}
                        </div>
                        <div style={styles.productDetails}>
                          <h4 style={styles.productName}>{item.name}</h4>
                          <div style={styles.productPrice}>₹ {item.price}</div>
                        </div>
                      </div>

                      <div style={styles.quantityControls}>
                        <button 
                          onClick={() => updateQuantity(i, Math.max(0, (item.quantity || 1) - 1))}
                          style={styles.quantityButton}
                        >
                          -
                        </button>
                        <span style={styles.quantityValue}>{item.quantity || 1}</span>
                        <button 
                          onClick={() => updateQuantity(i, (item.quantity || 1) + 1)}
                          style={styles.quantityButton}
                        >
                          +
                        </button>
                      </div>

                      <div style={styles.itemTotal}>
                        ₹ {(Number(item.price) * (item.quantity || 1)).toLocaleString()}
                      </div>

                      <div style={styles.removeButtonWrapper}>
                        <button 
                          onClick={() => removeFromCart(i)} 
                          style={styles.removeButton}
                        >
                          <span style={styles.removeIcon}>🗑️</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Cart Summary */}
                <div style={styles.cartSummary}>
                  <div style={styles.summaryContent}>
                    <div style={styles.summaryRow}>
                      <span>Subtotal</span>
                      <span>₹ {total.toLocaleString()}</span>
                    </div>
                    <div style={styles.summaryRow}>
                      <span>Shipping</span>
                      <span>Free</span>
                    </div>
                    <div style={styles.divider}></div>
                    <div style={styles.totalRow}>
                      <span style={styles.totalLabel}>Total</span>
                      <span style={styles.totalAmount}>₹ {total.toLocaleString()}</span>
                    </div>
                  </div>
                  
                  <div style={styles.checkoutSection}>
                    <button 
                      onClick={() => nav("/checkout")} 
                      style={styles.checkoutButton}
                    >
                      Proceed to Checkout
                      <span style={styles.checkoutArrow}>→</span>
                    </button>
                    <button 
                      onClick={() => nav("/products")} 
                      style={styles.continueShoppingButton}
                    >
                      Continue Shopping
                    </button>
                  </div>
                </div>
              </div>
            </>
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
  cartContainer: {
    backgroundColor: 'white',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb',
  },
  cartHeader: {
    padding: '2rem',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: '#fafafa',
  },
  cartTitle: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: '0.25rem',
  },
  cartSubtitle: {
    fontSize: '0.875rem',
    color: '#6b7280',
  },
  emptyState: {
    textAlign: 'center',
    padding: '4rem 2rem',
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
    marginBottom: '1.5rem',
  },
  shopButton: {
    backgroundColor: '#f97316',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '10px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  cartContent: {
    padding: '2rem',
  },
  itemsHeader: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 0.5fr',
    padding: '0 0 1rem 0',
    borderBottom: '1px solid #e5e7eb',
    fontSize: '0.75rem',
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  headerProduct: {
    textAlign: 'left',
  },
  headerQuantity: {
    textAlign: 'center',
  },
  headerTotal: {
    textAlign: 'right',
  },
  headerAction: {
    textAlign: 'center',
  },
  itemsList: {
    marginBottom: '2rem',
  },
  cartItem: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 0.5fr',
    alignItems: 'center',
    padding: '1.5rem 0',
    borderBottom: '1px solid #f3f4f6',
    transition: 'background-color 0.2s ease',
  },
  productInfo: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
  },
  productImageWrapper: {
    width: '80px',
    height: '80px',
    borderRadius: '8px',
    overflow: 'hidden',
    backgroundColor: '#f9fafb',
    flexShrink: 0,
  },
  productImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  noImage: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
    fontSize: '1.5rem',
  },
  productDetails: {
    flex: 1,
  },
  productName: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: '0.25rem',
  },
  productPrice: {
    fontSize: '0.875rem',
    color: '#6b7280',
  },
  quantityControls: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  quantityButton: {
    width: '32px',
    height: '32px',
    backgroundColor: '#f3f4f6',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'inherit',
  },
  quantityValue: {
    minWidth: '32px',
    textAlign: 'center',
    fontSize: '0.875rem',
    fontWeight: '500',
  },
  itemTotal: {
    textAlign: 'right',
    fontSize: '1rem',
    fontWeight: '600',
    color: '#f97316',
  },
  removeButtonWrapper: {
    textAlign: 'center',
  },
  removeButton: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1.1rem',
    padding: '8px',
    borderRadius: '8px',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  removeIcon: {
    fontSize: '1.1rem',
  },
  cartSummary: {
    backgroundColor: '#fafafa',
    borderRadius: '12px',
    padding: '1.5rem',
    marginTop: '1rem',
  },
  summaryContent: {
    maxWidth: '300px',
    marginLeft: 'auto',
  },
  summaryRow: {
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
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.75rem 0',
    fontSize: '1rem',
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  totalLabel: {
    fontSize: '1rem',
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#f97316',
  },
  checkoutSection: {
    marginTop: '1.5rem',
    display: 'flex',
    gap: '1rem',
    justifyContent: 'flex-end',
  },
  checkoutButton: {
    backgroundColor: '#f97316',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '10px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontFamily: 'inherit',
  },
  checkoutArrow: {
    transition: 'transform 0.2s ease',
    display: 'inline-block',
  },
  continueShoppingButton: {
    backgroundColor: 'transparent',
    color: '#f97316',
    border: '1px solid #f97316',
    padding: '0.75rem 1.5rem',
    borderRadius: '10px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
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
  
  .cart-item:hover {
    background-color: #fef9f0;
  }
  
  .quantity-button:hover {
    background-color: #e5e7eb;
    transform: translateY(-1px);
  }
  
  .remove-button:hover {
    background-color: #fee2e2;
    transform: scale(1.05);
  }
  
  .checkout-button:hover {
    background-color: #fb923c;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
  }
  
  .checkout-button:hover .checkout-arrow {
    transform: translateX(4px);
  }
  
  .continue-shopping-button:hover {
    background-color: #fef9f0;
    transform: translateY(-2px);
  }
  
  .shop-button:hover {
    background-color: #fb923c;
    transform: translateY(-2px);
  }
  
  @media (max-width: 768px) {
    .main-content {
      padding: 1rem !important;
    }
    
    .cart-content {
      padding: 1rem !important;
    }
    
    .items-header {
      display: none !important;
    }
    
    .cart-item {
      grid-template-columns: 1fr !important;
      gap: 1rem !important;
      position: relative;
    }
    
    .product-info {
      flex-direction: column;
      text-align: center;
    }
    
    .quantity-controls {
      justify-content: center;
    }
    
    .item-total {
      text-align: center;
    }
    
    .remove-button-wrapper {
      position: absolute;
      top: 1rem;
      right: 1rem;
    }
    
    .checkout-section {
      flex-direction: column;
    }
    
    .summary-content {
      max-width: 100% !important;
      margin: 0 !important;
    }
  }
`;

document.head.appendChild(styleSheet);

export default Cart;