import { useState } from "react";
import { inspectText } from "../utils/securityMonitor";

function AddProduct() {
  const [product, setProduct] = useState({ name: "", price: "", description: "", image: "" });
  const [status, setStatus] = useState("");

  const handleChange = (evt) => {
    const { name, value } = evt.target;
    setProduct((prev) => ({ ...prev, [name]: value }));
    inspectText(value, { field: name, vector: "admin.add_product" });
  };

  const handleSubmit = (evt) => {
    evt.preventDefault();

    if (!product.name || !product.price) {
      setStatus("Name and price are required");
      return;
    }

    const stored = JSON.parse(localStorage.getItem("products")) || [];
    const nextProduct = {
      ...product,
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now(),
      price: Number(product.price)
    };

    localStorage.setItem("products", JSON.stringify([...stored, nextProduct]));
    setStatus(`Saved ${product.name}`);
    setProduct({ name: "", price: "", description: "", image: "" });
    
    // Auto-hide status message after 3 seconds
    setTimeout(() => setStatus(""), 3000);
  };

  return (
    <div style={styles.container}>
      {/* Background Decoration */}
      <div style={styles.bgDecoration}>
        <div style={styles.bgCircle1}></div>
        <div style={styles.bgCircle2}></div>
        <div style={styles.bgCircle3}></div>
      </div>

      {/* Main Card */}
      <div style={styles.card}>
        <div style={styles.cardContent}>
          {/* Header */}
          <div style={styles.header}>
            <div style={styles.iconWrapper}>
              <span style={styles.headerIcon}>➕</span>
            </div>
            <h1 style={styles.title}>Add New Product</h1>
            <p style={styles.subtitle}>Fill in the details below to add a product to your store</p>
          </div>

          {/* Form */}
          <form style={styles.form} onSubmit={handleSubmit}>
            <div style={styles.formGrid}>
              {/* Left Column */}
              <div style={styles.formColumn}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    <span style={styles.labelIcon}>📦</span>
                    Product Name *
                  </label>
                  <div style={styles.inputWrapper}>
                    <input
                      name="name"
                      value={product.name}
                      onChange={handleChange}
                      placeholder="e.g., Wireless Headphones"
                      style={styles.input}
                    />
                    {product.name && <span style={styles.inputCheck}>✓</span>}
                  </div>
                  <p style={styles.hint}>This field is required</p>
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    <span style={styles.labelIcon}>💰</span>
                    Price (₹) *
                  </label>
                  <div style={styles.inputWrapper}>
                    <span style={styles.priceSymbol}>₹</span>
                    <input
                      name="price"
                      type="number"
                      value={product.price}
                      onChange={handleChange}
                      placeholder="0.00"
                      style={{...styles.input, ...styles.priceInput}}
                    />
                  </div>
                  <p style={styles.hint}>Enter the product price in Indian Rupees</p>
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    <span style={styles.labelIcon}>🖼️</span>
                    Image URL
                  </label>
                  <div style={styles.inputWrapper}>
                    <input
                      name="image"
                      value={product.image}
                      onChange={handleChange}
                      placeholder="https://example.com/product-image.jpg"
                      style={styles.input}
                    />
                  </div>
                  <p style={styles.hint}>Provide a valid image URL (optional)</p>
                </div>
              </div>

              {/* Right Column */}
              <div style={styles.formColumn}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    <span style={styles.labelIcon}>📝</span>
                    Description
                  </label>
                  <div style={styles.inputWrapper}>
                    <textarea
                      name="description"
                      value={product.description}
                      onChange={handleChange}
                      placeholder="Write a detailed description of the product..."
                      style={styles.textarea}
                      rows="6"
                    />
                  </div>
                  <p style={styles.hint}>Provide detailed information about the product</p>
                </div>

                {/* Image Preview */}
                {product.image && (
                  <div style={styles.imagePreview}>
                    <label style={styles.label}>
                      <span style={styles.labelIcon}>👁️</span>
                      Image Preview
                    </label>
                    <div style={styles.previewContainer}>
                      <img 
                        src={product.image} 
                        alt="Preview" 
                        style={styles.previewImage}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://via.placeholder.com/200x200?text=Invalid+URL';
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Status Message */}
            {status && (
              <div style={status.includes("Saved") ? styles.successMessage : styles.errorMessage}>
                <span style={styles.messageIcon}>
                  {status.includes("Saved") ? "✅" : "⚠️"}
                </span>
                <span>{status}</span>
              </div>
            )}

            {/* Form Actions */}
            <div style={styles.formActions}>
              <button 
                type="button" 
                style={styles.clearButton}
                onClick={() => {
                  setProduct({ name: "", price: "", description: "", image: "" });
                  setStatus("");
                }}
              >
                <span>🗑️</span> Clear Form
              </button>
              <button type="submit" style={styles.submitButton}>
                <span>💾</span> Save Product
                <span style={styles.buttonArrow}>→</span>
              </button>
            </div>
          </form>

          {/* Tips Section */}
          <div style={styles.tipsSection}>
            <div style={styles.tipsHeader}>
              <span style={styles.tipsIcon}>💡</span>
              <strong>Pro Tips</strong>
            </div>
            <div style={styles.tipsList}>
              <div style={styles.tipItem}>
                <span style={styles.tipBullet}>•</span>
                Use high-quality images for better product presentation
              </div>
              <div style={styles.tipItem}>
                <span style={styles.tipBullet}>•</span>
                Write detailed descriptions to help customers make informed decisions
              </div>
              <div style={styles.tipItem}>
                <span style={styles.tipBullet}>•</span>
                Set competitive prices to attract more customers
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #fef9f0 0%, #ffffff 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  },
  bgDecoration: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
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
  card: {
    position: 'relative',
    zIndex: 1,
    width: '100%',
    maxWidth: '1000px',
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    backdropFilter: 'blur(10px)',
    borderRadius: '32px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    overflow: 'hidden',
    animation: 'slideUp 0.6s ease-out',
  },
  cardContent: {
    padding: '2.5rem',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  iconWrapper: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '64px',
    height: '64px',
    backgroundColor: '#fef9f0',
    borderRadius: '50%',
    marginBottom: '1rem',
  },
  headerIcon: {
    fontSize: '2rem',
  },
  title: {
    fontSize: '1.875rem',
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: '0.5rem',
  },
  subtitle: {
    fontSize: '0.875rem',
    color: '#666666',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '2rem',
  },
  formColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#374151',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  labelIcon: {
    fontSize: '1rem',
  },
  inputWrapper: {
    position: 'relative',
    width: '100%',
  },
  input: {
    width: '100%',
    padding: '0.875rem 1rem',
    fontSize: '0.95rem',
    border: '1.5px solid #e5e7eb',
    borderRadius: '12px',
    backgroundColor: 'white',
    color: '#1a1a1a',
    transition: 'all 0.2s ease',
    outline: 'none',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  priceInput: {
    paddingLeft: '2rem',
  },
  priceSymbol: {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#6b7280',
    fontSize: '0.95rem',
    fontWeight: '500',
  },
  textarea: {
    width: '100%',
    padding: '0.875rem 1rem',
    fontSize: '0.95rem',
    border: '1.5px solid #e5e7eb',
    borderRadius: '12px',
    backgroundColor: 'white',
    color: '#1a1a1a',
    transition: 'all 0.2s ease',
    outline: 'none',
    fontFamily: 'inherit',
    resize: 'vertical',
    boxSizing: 'border-box',
  },
  inputCheck: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#10b981',
    fontSize: '1rem',
    fontWeight: 'bold',
  },
  hint: {
    fontSize: '0.7rem',
    color: '#9ca3af',
    margin: 0,
  },
  imagePreview: {
    marginTop: '0.5rem',
  },
  previewContainer: {
    marginTop: '0.5rem',
    borderRadius: '12px',
    overflow: 'hidden',
    border: '1px solid #e5e7eb',
    backgroundColor: '#f9fafb',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '1rem',
  },
  previewImage: {
    maxWidth: '100%',
    maxHeight: '200px',
    objectFit: 'contain',
    borderRadius: '8px',
  },
  successMessage: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '1rem',
    backgroundColor: '#f0fdf4',
    borderLeft: '4px solid #10b981',
    borderRadius: '12px',
    fontSize: '0.875rem',
    color: '#166534',
    animation: 'slideIn 0.3s ease',
  },
  errorMessage: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '1rem',
    backgroundColor: '#fef2f2',
    borderLeft: '4px solid #dc2626',
    borderRadius: '12px',
    fontSize: '0.875rem',
    color: '#991b1b',
    animation: 'slideIn 0.3s ease',
  },
  messageIcon: {
    fontSize: '1rem',
  },
  formActions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.5rem',
  },
  clearButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    color: '#374151',
    border: '1px solid #e5e7eb',
    padding: '0.875rem',
    borderRadius: '12px',
    fontSize: '0.9rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: 'inherit',
  },
  submitButton: {
    flex: 2,
    backgroundColor: '#f97316',
    color: 'white',
    border: 'none',
    padding: '0.875rem',
    borderRadius: '12px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: 'inherit',
  },
  buttonArrow: {
    marginLeft: '4px',
    transition: 'transform 0.2s ease',
    display: 'inline-block',
  },
  tipsSection: {
    marginTop: '2rem',
    padding: '1.25rem',
    backgroundColor: '#fef9f0',
    borderRadius: '16px',
    border: '1px solid #ffedd5',
  },
  tipsHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '0.75rem',
    color: '#f97316',
    fontSize: '0.875rem',
  },
  tipsIcon: {
    fontSize: '1rem',
  },
  tipsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  tipItem: {
    fontSize: '0.8rem',
    color: '#78350f',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  tipBullet: {
    color: '#f97316',
    fontWeight: 'bold',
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
  
  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(-20px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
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
  
  .submit-button:hover {
    background-color: #fb923c;
    box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
  }
  
  .submit-button:hover .button-arrow {
    transform: translateX(4px);
  }
  
  .clear-button:hover {
    background-color: #e5e7eb;
    border-color: #f97316;
  }
  
  @media (max-width: 768px) {
    .card-content {
      padding: 1.5rem !important;
    }
    
    .form-grid {
      grid-template-columns: 1fr !important;
      gap: 1rem !important;
    }
    
    .form-actions {
      flex-direction: column;
    }
  }
`;

document.head.appendChild(styleSheet);

export default AddProduct;