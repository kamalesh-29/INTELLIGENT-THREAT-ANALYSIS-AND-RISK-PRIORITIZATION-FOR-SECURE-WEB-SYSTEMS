import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";

function AdminLayout() {
  const nav = useNavigate();
  const location = useLocation();
  const { logout } = useContext(AuthContext);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [adminName, setAdminName] = useState("Admin");

  useEffect(() => {
    // Get admin info from localStorage or session
    const adminSession = localStorage.getItem("admin_session");
    if (adminSession) {
      try {
        const session = JSON.parse(adminSession);
        setAdminName(session.email?.split('@')[0] || "Admin");
      } catch (e) {
        console.error("Failed to parse admin session");
      }
    }
  }, []);

  const handleLogout = () => {
    logout();
    localStorage.removeItem("admin_session");
    nav('/');
  };

  const navItems = [
    { path: "/admin", label: "Dashboard", icon: "📊" },
    { path: "/admin/add-product", label: "Add Product", icon: "➕" },
    { path: "/admin/transactions", label: "Transactions", icon: "💳" },
    { path: "/admin/checkouts", label: "Checkouts", icon: "🛒" },
  ];

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <nav style={styles.navbar}>
        <div style={styles.navContent}>
          {/* Logo */}
          <div style={styles.logo} onClick={() => nav('/admin')}>
            <span style={styles.logoIcon}>🛍️</span>
            <span style={styles.logoText}>Store<span style={styles.logoAccent}>Hub</span></span>
            <span style={styles.adminBadge}>Admin Panel</span>
          </div>

          {/* Desktop Navigation */}
          <div style={styles.desktopNav}>
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  ...styles.navLink,
                  ...(location.pathname === item.path ? styles.navLinkActive : {})
                }}
              >
                <span style={styles.navIcon}>{item.icon}</span>
                {item.label}
                {location.pathname === item.path && <span style={styles.activeIndicator}></span>}
              </Link>
            ))}
          </div>

          {/* User Section */}
          <div style={styles.userSection}>
            <div style={styles.userInfo}>
              <div style={styles.avatar}>
                <span style={styles.avatarIcon}>👑</span>
              </div>
              <div style={styles.userDetails}>
                <span style={styles.userName}>{adminName}</span>
                <span style={styles.userRole}>Administrator</span>
              </div>
            </div>
            <button onClick={handleLogout} style={styles.logoutButton}>
              <span style={styles.logoutIcon}>🚪</span>
              Logout
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button 
            style={styles.mobileMenuButton}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <span style={styles.menuIcon}>{isMobileMenuOpen ? "✕" : "☰"}</span>
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div style={styles.mobileNav}>
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  ...styles.mobileNavLink,
                  ...(location.pathname === item.path ? styles.mobileNavLinkActive : {})
                }}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span style={styles.navIcon}>{item.icon}</span>
                {item.label}
              </Link>
            ))}
            <div style={styles.mobileDivider}></div>
            <button onClick={handleLogout} style={styles.mobileLogoutButton}>
              <span style={styles.logoutIcon}>🚪</span>
              Logout
            </button>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main style={styles.mainContent}>
        <div style={styles.contentWrapper}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f8f9fa',
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  },
  navbar: {
    backgroundColor: 'white',
    borderBottom: '1px solid #e5e7eb',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  navContent: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0.75rem 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '2rem',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    fontSize: '1.25rem',
    fontWeight: 'bold',
    transition: 'transform 0.2s ease',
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
    fontWeight: '500',
  },
  desktopNav: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    flex: 1,
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '0.625rem 1.25rem',
    color: '#4b5563',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: '500',
    borderRadius: '10px',
    transition: 'all 0.2s ease',
    position: 'relative',
  },
  navLinkActive: {
    backgroundColor: '#fef9f0',
    color: '#f97316',
  },
  navIcon: {
    fontSize: '1.1rem',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: '-1px',
    left: '1rem',
    right: '1rem',
    height: '2px',
    backgroundColor: '#f97316',
    borderRadius: '2px',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '0.5rem',
    borderRadius: '12px',
    backgroundColor: '#f9fafb',
  },
  avatar: {
    width: '36px',
    height: '36px',
    backgroundColor: '#f97316',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIcon: {
    fontSize: '1.1rem',
  },
  userDetails: {
    display: 'flex',
    flexDirection: 'column',
  },
  userName: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#1a1a1a',
  },
  userRole: {
    fontSize: '0.7rem',
    color: '#6b7280',
  },
  logoutButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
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
  mobileMenuButton: {
    display: 'none',
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    color: '#1a1a1a',
    padding: '0.5rem',
  },
  menuIcon: {
    fontSize: '1.5rem',
  },
  mobileNav: {
    display: 'none',
    flexDirection: 'column',
    backgroundColor: 'white',
    borderTop: '1px solid #e5e7eb',
    padding: '1rem',
    gap: '0.5rem',
  },
  mobileNavLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '0.75rem 1rem',
    color: '#4b5563',
    textDecoration: 'none',
    fontSize: '1rem',
    borderRadius: '10px',
    transition: 'all 0.2s ease',
  },
  mobileNavLinkActive: {
    backgroundColor: '#fef9f0',
    color: '#f97316',
  },
  mobileDivider: {
    height: '1px',
    backgroundColor: '#e5e7eb',
    margin: '0.5rem 0',
  },
  mobileLogoutButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    padding: '0.75rem 1rem',
    borderRadius: '10px',
    fontSize: '1rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
    width: '100%',
  },
  mainContent: {
    minHeight: 'calc(100vh - 73px)',
    backgroundColor: '#f8f9fa',
  },
  contentWrapper: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '2rem',
  },
};

// Add CSS animations and hover effects
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .nav-link:hover:not(.nav-link-active) {
    background-color: #f9fafb;
    color: #f97316;
    transform: translateY(-1px);
  }
  
  .logo:hover {
    transform: scale(1.02);
  }
  
  .logout-button:hover {
    background-color: #fecaca;
    transform: translateY(-2px);
    box-shadow: 0 2px 8px rgba(220, 38, 38, 0.2);
  }
  
  .mobile-nav {
    animation: slideDown 0.3s ease;
  }
  
  @media (max-width: 1024px) {
    .desktop-nav {
      display: none !important;
    }
    
    .user-section {
      display: none !important;
    }
    
    .mobile-menu-button {
      display: block !important;
    }
    
    .mobile-nav {
      display: flex !important;
    }
    
    .nav-content {
      padding: 0.75rem 1rem !important;
    }
    
    .logo {
      font-size: 1rem !important;
    }
    
    .admin-badge {
      display: none;
    }
  }
  
  @media (max-width: 640px) {
    .content-wrapper {
      padding: 1rem !important;
    }
    
    .logo-text {
      font-size: 1rem;
    }
    
    .logo-icon {
      font-size: 1.25rem;
    }
  }
`;

document.head.appendChild(styleSheet);

export default AdminLayout;