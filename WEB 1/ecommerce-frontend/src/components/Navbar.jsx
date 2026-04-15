import { Link } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import { CartContext } from "../context/CartContext";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const { cart } = useContext(CartContext);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  const count = cart.reduce((s, p) => s + (p.quantity || 1), 0);
  
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { path: "/", label: "Home", icon: "🏠" },
    { path: "/shop", label: "Shop", icon: "🛍️" },
    { path: "/about", label: "About", icon: "📖" },
    { path: "/contact", label: "Contact", icon: "📞" },
  ];

  const styles = {
    navbar: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 1000,
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      background: isScrolled 
        ? 'rgba(255, 255, 255, 0.95)' 
        : 'rgba(255, 255, 255, 0.98)',
      backdropFilter: isScrolled ? 'blur(10px)' : 'blur(0)',
      boxShadow: isScrolled 
        ? '0 4px 20px rgba(0, 0, 0, 0.08)' 
        : '0 1px 0 rgba(0, 0, 0, 0.05)',
      borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
    },
    container: {
      maxWidth: '1400px',
      margin: '0 auto',
      padding: '12px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    logo: {
      fontSize: '28px',
      fontWeight: 'bold',
      background: 'linear-gradient(135deg, #FF6B35 0%, #FF8C42 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
      textDecoration: 'none',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    logoIcon: {
      background: 'linear-gradient(135deg, #FF6B35, #FF8C42)',
      padding: '8px',
      borderRadius: '12px',
      display: 'inline-block',
      fontSize: '20px',
    },
    navLinks: {
      display: 'flex',
      gap: '32px',
      alignItems: 'center',
    },
    navLink: {
      textDecoration: 'none',
      color: '#2C3E50',
      fontSize: '16px',
      fontWeight: '500',
      position: 'relative',
      padding: '8px 0',
      transition: 'color 0.3s ease',
    },
    navLinkHover: {
      color: '#FF6B35',
    },
    navLinkUnderline: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: '2px',
      background: 'linear-gradient(90deg, #FF6B35, #FF8C42)',
      borderRadius: '2px',
    },
    cartContainer: {
      position: 'relative',
      cursor: 'pointer',
    },
    cartButton: {
      background: 'linear-gradient(135deg, #FF6B35, #FF8C42)',
      border: 'none',
      borderRadius: '12px',
      padding: '8px 16px',
      color: 'white',
      fontSize: '18px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      position: 'relative',
      overflow: 'hidden',
    },
    cartCount: {
      background: '#2C3E50',
      color: 'white',
      borderRadius: '20px',
      padding: '2px 8px',
      fontSize: '12px',
      fontWeight: 'bold',
      marginLeft: '4px',
    },
    mobileMenuButton: {
      display: 'none',
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#2C3E50',
      padding: '8px',
      borderRadius: '8px',
      transition: 'all 0.3s ease',
    },
    mobileMenu: {
      position: 'fixed',
      top: '70px',
      left: 0,
      right: 0,
      background: 'white',
      padding: '24px',
      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
      borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
    },
    mobileNavLink: {
      display: 'block',
      padding: '12px 0',
      textDecoration: 'none',
      color: '#2C3E50',
      fontSize: '18px',
      fontWeight: '500',
      borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
      transition: 'color 0.3s ease',
    },
  };

  return (
    <>
      <nav style={styles.navbar}>
        <div style={styles.container}>
          {/* Logo */}
          <Link to="/" style={styles.logo}>
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
              style={styles.logoIcon}
            >
              🛒
            </motion.div>
            <motion.span
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              ShopHub
            </motion.span>
          </Link>

          {/* Desktop Navigation */}
          <div style={styles.navLinks}>
            {navItems.map((item, index) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={item.path}
                  style={styles.navLink}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#FF6B35';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#2C3E50';
                  }}
                >
                  <span style={{ marginRight: '6px' }}>{item.icon}</span>
                  {item.label}
                  <motion.div
                    style={styles.navLinkUnderline}
                    initial={{ scaleX: 0 }}
                    whileHover={{ scaleX: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                </Link>
              </motion.div>
            ))}

            {/* Cart */}
            <motion.div
              style={styles.cartContainer}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Link to="/cart" style={{ textDecoration: 'none' }}>
                <motion.button
                  style={styles.cartButton}
                  whileHover={{ y: -2 }}
                  animate={isHovered ? { scale: 1.05 } : { scale: 1 }}
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={() => setIsHovered(false)}
                >
                  🛍️ Cart
                  <AnimatePresence>
                    {count > 0 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        style={styles.cartCount}
                      >
                        {count}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </Link>
            </motion.div>
          </div>

          {/* Mobile Menu Button */}
          <motion.button
            style={styles.mobileMenuButton}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? '✕' : '☰'}
          </motion.button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            style={styles.mobileMenu}
          >
            {navItems.map((item, index) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={item.path}
                  style={styles.mobileNavLink}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span style={{ marginRight: '12px' }}>{item.icon}</span>
                  {item.label}
                </Link>
              </motion.div>
            ))}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              style={{ marginTop: '16px' }}
            >
              <Link
                to="/cart"
                style={{
                  ...styles.mobileNavLink,
                  background: 'linear-gradient(135deg, #FF6B35, #FF8C42)',
                  color: 'white',
                  borderRadius: '12px',
                  textAlign: 'center',
                  borderBottom: 'none',
                }}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                🛍️ Cart ({count})
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add some CSS for responsive design */}
      <style jsx>{`
        @media (max-width: 768px) {
          .navLinks {
            display: none;
          }
          .mobileMenuButton {
            display: block !important;
          }
        }
        @media (min-width: 769px) {
          .mobileMenuButton {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}