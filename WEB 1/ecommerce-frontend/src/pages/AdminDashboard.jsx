import { useEffect, useState } from "react";

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: "", price: "", description: "", image: "" });

  useEffect(() => {
    const load = () => setProducts(JSON.parse(localStorage.getItem("products")) || []);
    load();
    const onStorage = () => load();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const startEdit = (p) => {
    setEditingId(p.id);
    setEditValues({ ...p });
  };

  const saveEdit = (id) => {
    const next = products.map((p) => (p.id === id ? { ...p, ...editValues, price: Number(editValues.price) } : p));
    localStorage.setItem("products", JSON.stringify(next));
    setProducts(next);
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValues({});
  };

  const remove = (id) => {
    const next = products.filter((p) => p.id !== id);
    localStorage.setItem("products", JSON.stringify(next));
    setProducts(next);
  };

  const addProduct = () => {
    if (!newProduct.name || !newProduct.price) return;
    const newId = Date.now();
    const productToAdd = {
      id: newId,
      name: newProduct.name,
      price: Number(newProduct.price),
      description: newProduct.description || "",
      image: newProduct.image || "",
    };
    const updated = [...products, productToAdd];
    localStorage.setItem("products", JSON.stringify(updated));
    setProducts(updated);
    setNewProduct({ name: "", price: "", description: "", image: "" });
    setShowAddModal(false);
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>🛍️</span>
            <span style={styles.logoText}>Store<span style={styles.logoAccent}>Hub</span></span>
            <span style={styles.adminBadge}>Admin Panel</span>
          </div>
          <div style={styles.stats}>
            <div style={styles.statCard}>
              <span style={styles.statIcon}>📦</span>
              <div>
                <div style={styles.statValue}>{products.length}</div>
                <div style={styles.statLabel}>Total Products</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        {/* Actions Bar */}
        <div style={styles.actionsBar}>
          <h1 style={styles.title}>Product Management</h1>
          <button 
            style={styles.addButton}
            onClick={() => setShowAddModal(true)}
          >
            <span style={styles.addIcon}>+</span>
            Add New Product
          </button>
        </div>

        {/* Products Grid */}
        {products.length === 0 ? (
          <div style={styles.emptyState}>
            <span style={styles.emptyIcon}>📦</span>
            <h3>No Products Yet</h3>
            <p>Click the "Add New Product" button to get started</p>
          </div>
        ) : (
          <div style={styles.productsGrid}>
            {products.map((product) => (
              <div key={product.id || product.name} style={styles.productCard}>
                {product.image && (
                  <div style={styles.productImageContainer}>
                    <img 
                      src={product.image} 
                      alt={product.name} 
                      style={styles.productImage}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                      }}
                    />
                  </div>
                )}

                {editingId === product.id ? (
                  <div style={styles.editForm}>
                    <div style={styles.formGroup}>
                      <label style={styles.formLabel}>Product Name</label>
                      <input 
                        style={styles.formInput}
                        value={editValues.name || ''} 
                        onChange={(e) => setEditValues((s) => ({ ...s, name: e.target.value }))}
                        placeholder="Enter product name"
                      />
                    </div>
                    
                    <div style={styles.formGroup}>
                      <label style={styles.formLabel}>Price (₹)</label>
                      <input 
                        type="number" 
                        style={styles.formInput}
                        value={editValues.price || ''} 
                        onChange={(e) => setEditValues((s) => ({ ...s, price: e.target.value }))}
                        placeholder="Enter price"
                      />
                    </div>
                    
                    <div style={styles.formGroup}>
                      <label style={styles.formLabel}>Description</label>
                      <textarea 
                        style={styles.formTextarea}
                        value={editValues.description || ''} 
                        onChange={(e) => setEditValues((s) => ({ ...s, description: e.target.value }))}
                        placeholder="Enter product description"
                        rows="3"
                      />
                    </div>
                    
                    <div style={styles.formGroup}>
                      <label style={styles.formLabel}>Image URL</label>
                      <input 
                        style={styles.formInput}
                        value={editValues.image || ''} 
                        onChange={(e) => setEditValues((s) => ({ ...s, image: e.target.value }))}
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>

                    <div style={styles.editActions}>
                      <button 
                        onClick={() => saveEdit(product.id)} 
                        style={styles.saveButton}
                      >
                        <span>💾</span> Save Changes
                      </button>
                      <button 
                        onClick={cancelEdit} 
                        style={styles.cancelButton}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={styles.productInfo}>
                    <div style={styles.productHeader}>
                      <h3 style={styles.productName}>{product.name}</h3>
                      <span style={styles.productPrice}>₹ {product.price}</span>
                    </div>
                    
                    {product.description && (
                      <p style={styles.productDescription}>{product.description}</p>
                    )}
                    
                    {!product.image && (
                      <div style={styles.noImageBadge}>
                        <span>📷</span> No image
                      </div>
                    )}

                    <div style={styles.productActions}>
                      <button 
                        onClick={() => startEdit(product)} 
                        style={styles.editButton}
                      >
                        <span>✏️</span> Edit
                      </button>
                      <button 
                        onClick={() => remove(product.id)} 
                        style={styles.deleteButton}
                      >
                        <span>🗑️</span> Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div style={styles.modalOverlay} onClick={() => setShowAddModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Add New Product</h2>
              <button 
                style={styles.modalClose}
                onClick={() => setShowAddModal(false)}
              >
                ✕
              </button>
            </div>
            
            <div style={styles.modalBody}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Product Name *</label>
                <input 
                  style={styles.formInput}
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  placeholder="Enter product name"
                />
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Price (₹) *</label>
                <input 
                  type="number"
                  style={styles.formInput}
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  placeholder="Enter price"
                />
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Description</label>
                <textarea 
                  style={styles.formTextarea}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  placeholder="Enter product description"
                  rows="3"
                />
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Image URL</label>
                <input 
                  style={styles.formInput}
                  value={newProduct.image}
                  onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>
            
            <div style={styles.modalFooter}>
              <button 
                style={styles.modalCancelButton}
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </button>
              <button 
                style={styles.modalAddButton}
                onClick={addProduct}
              >
                Add Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f8f9fa',
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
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
  adminBadge: {
    backgroundColor: '#f97316',
    color: 'white',
    fontSize: '0.7rem',
    padding: '2px 8px',
    borderRadius: '20px',
    marginLeft: '8px',
  },
  stats: {
    display: 'flex',
    gap: '1rem',
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: '#fef9f0',
    padding: '0.5rem 1rem',
    borderRadius: '12px',
    border: '1px solid #ffedd5',
  },
  statIcon: {
    fontSize: '1.5rem',
  },
  statValue: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#f97316',
  },
  statLabel: {
    fontSize: '0.7rem',
    color: '#666',
  },
  mainContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
  },
  actionsBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  title: {
    fontSize: '1.875rem',
    fontWeight: 'bold',
    color: '#1a1a1a',
    margin: 0,
  },
  addButton: {
    backgroundColor: '#f97316',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '12px',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontFamily: 'inherit',
  },
  addIcon: {
    fontSize: '1.2rem',
    fontWeight: 'bold',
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
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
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
    backgroundColor: '#f3f4f6',
  },
  productImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.3s ease',
  },
  productInfo: {
    padding: '1.25rem',
  },
  productHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '0.75rem',
  },
  productName: {
    fontSize: '1.125rem',
    fontWeight: '600',
    color: '#1a1a1a',
    margin: 0,
  },
  productPrice: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#f97316',
  },
  productDescription: {
    fontSize: '0.875rem',
    color: '#6b7280',
    lineHeight: '1.5',
    marginBottom: '1rem',
  },
  noImageBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    backgroundColor: '#f3f4f6',
    color: '#6b7280',
    fontSize: '0.75rem',
    padding: '0.25rem 0.5rem',
    borderRadius: '6px',
    marginBottom: '1rem',
  },
  productActions: {
    display: 'flex',
    gap: '0.75rem',
    marginTop: '1rem',
  },
  editButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    color: '#374151',
    border: '1px solid #e5e7eb',
    padding: '0.5rem',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    fontFamily: 'inherit',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    border: '1px solid #fecaca',
    padding: '0.5rem',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    fontFamily: 'inherit',
  },
  editForm: {
    padding: '1.25rem',
  },
  formGroup: {
    marginBottom: '1rem',
  },
  formLabel: {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#374151',
    marginBottom: '0.5rem',
  },
  formInput: {
    width: '100%',
    padding: '0.625rem 0.75rem',
    fontSize: '0.875rem',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    backgroundColor: 'white',
    color: '#1a1a1a',
    transition: 'all 0.2s ease',
    outline: 'none',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  formTextarea: {
    width: '100%',
    padding: '0.625rem 0.75rem',
    fontSize: '0.875rem',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    backgroundColor: 'white',
    color: '#1a1a1a',
    transition: 'all 0.2s ease',
    outline: 'none',
    fontFamily: 'inherit',
    resize: 'vertical',
    boxSizing: 'border-box',
  },
  editActions: {
    display: 'flex',
    gap: '0.75rem',
    marginTop: '1rem',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    padding: '0.5rem',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    fontFamily: 'inherit',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    color: '#6b7280',
    border: '1px solid #e5e7eb',
    padding: '0.5rem',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    animation: 'fadeIn 0.2s ease',
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '20px',
    width: '90%',
    maxWidth: '500px',
    maxHeight: '90vh',
    overflow: 'auto',
    animation: 'slideUp 0.3s ease',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.5rem',
    borderBottom: '1px solid #e5e7eb',
  },
  modalTitle: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#1a1a1a',
    margin: 0,
  },
  modalClose: {
    background: 'none',
    border: 'none',
    fontSize: '1.25rem',
    cursor: 'pointer',
    color: '#9ca3af',
    transition: 'color 0.2s ease',
    padding: '4px',
  },
  modalBody: {
    padding: '1.5rem',
  },
  modalFooter: {
    display: 'flex',
    gap: '0.75rem',
    padding: '1.5rem',
    borderTop: '1px solid #e5e7eb',
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    color: '#374151',
    border: '1px solid #e5e7eb',
    padding: '0.625rem',
    borderRadius: '10px',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  modalAddButton: {
    flex: 1,
    backgroundColor: '#f97316',
    color: 'white',
    border: 'none',
    padding: '0.625rem',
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
  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  input:focus, textarea:focus {
    border-color: #f97316 !important;
    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1) !important;
  }
  
  button:hover:not(:disabled) {
    transform: translateY(-2px);
  }
  
  button:active:not(:disabled) {
    transform: translateY(0);
  }
  
  .add-button:hover {
    background-color: #fb923c;
    box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
  }
  
  .edit-button:hover {
    background-color: #e5e7eb;
    border-color: #f97316;
  }
  
  .delete-button:hover {
    background-color: #fecaca;
    border-color: #dc2626;
  }
  
  .save-button:hover {
    background-color: #059669;
  }
  
  .product-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
  }
  
  .product-card:hover .product-image {
    transform: scale(1.05);
  }
  
  @media (max-width: 768px) {
    .main-content {
      padding: 1rem !important;
    }
    
    .products-grid {
      grid-template-columns: 1fr !important;
    }
    
    .actions-bar {
      flex-direction: column;
      align-items: stretch;
    }
  }
`;

document.head.appendChild(styleSheet);

export default AdminDashboard;