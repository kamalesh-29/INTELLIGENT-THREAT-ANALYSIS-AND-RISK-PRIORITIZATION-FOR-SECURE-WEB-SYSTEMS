import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

function Home() {
  const nav = useNavigate();
  const [isVisible, setIsVisible] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % 3);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      title: "Premium Quality",
      description: "Curated selection of high-quality products from trusted brands.",
      icon: "✨",
    },
    {
      title: "Fast Delivery",
      description: "Lightning-fast shipping with real-time tracking.",
      icon: "🚚",
    },
    {
      title: "24/7 Support",
      description: "Round-the-clock customer service for all your needs.",
      icon: "💬",
    },
  ];

  const stats = [
    { value: "10K+", label: "Happy Customers" },
    { value: "500+", label: "Products" },
    { value: "99%", label: "Satisfaction" },
  ];

  const portalOptions = [
    {
      title: "Shopper Access",
      description: "Track orders, manage your cart, and pick up where you left off.",
      badge: "Customers",
      buttonText: "User Login",
      buttonColor: "#0ea5e9",
      path: "/login",
    },
    {
      title: "Admin Console",
      description: "Approve checkouts, update inventory, and monitor store activity in real time.",
      badge: "Admins",
      buttonText: "Admin Portal",
      buttonColor: "#1a1a1a",
      path: "/admin-login",
    },
  ];

  return (
    <div style={styles.container}>
      {/* Modern Navbar */}
      <nav style={styles.navbar}>
        <div style={styles.navContent}>
          <div style={styles.logo} onClick={() => nav('/')}>
            <span style={styles.logoIcon}>🛍️</span>
            <span style={styles.logoText}>Store<span style={styles.logoAccent}>Hub</span></span>
          </div>
          <div style={styles.navLinks}>
            
            <div style={styles.navDivider}></div>
            <button 
              style={{...styles.navButton, ...styles.navButtonOutline}} 
              onClick={() => nav('/login')}
            >
              Login
            </button>
            <button 
              style={{...styles.navButton, ...styles.navButtonPrimary}} 
              onClick={() => nav('/register')}
            >
              Register
            </button>
          </div>
          <button style={styles.menuButton} aria-label="Menu">
            ☰
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div style={styles.hero}>
        <div style={{...styles.heroContent, opacity: isVisible ? 1 : 0, transform: isVisible ? 'translateY(0)' : 'translateY(30px)'}}>
          <div style={styles.heroBadge}>
            <span style={styles.heroBadgeIcon}>⚡</span>
            Welcome to the Future of Shopping
          </div>
          <h1 style={styles.heroTitle}>
            Welcome to the <span style={styles.heroAccent}>Store</span>
          </h1>
          <p style={styles.heroSubtitle}>
            Discover amazing products, exclusive deals, and a seamless shopping experience.
            Choose how you'd like to continue your journey with us.
          </p>
          <div style={styles.heroButtons}>
            <button 
              style={styles.primaryButton}
              onClick={() => nav('/register')}
              onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
            >
              Get Started
              <span style={styles.buttonArrow}>→</span>
            </button>
            <button 
              style={styles.secondaryButton}
              onClick={() => nav('/products')}
            >
              Browse Products
            </button>
          </div>
        </div>
      </div>

      {/* Portal Selection */}
      <section style={styles.portalSection}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionTag}>Choose Your Portal</span>
          <h2 style={styles.sectionTitle}>Log In by Role</h2>
          <p style={styles.sectionSubtitle}>Admins and customers now sign in through dedicated experiences.</p>
        </div>
        <div style={styles.portalGrid}>
          {portalOptions.map((option) => (
            <div key={option.title} style={styles.portalCard}>
              <span style={styles.portalBadge}>{option.badge}</span>
              <h3 style={styles.portalTitle}>{option.title}</h3>
              <p style={styles.portalDescription}>{option.description}</p>
              <button
                style={{ ...styles.portalButton, backgroundColor: option.buttonColor }}
                onClick={() => nav(option.path)}
              >
                {option.buttonText}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <div style={styles.featuresSection}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionTag}>Why Choose Us</span>
          <h2 style={styles.sectionTitle}>Experience the Difference</h2>
          <p style={styles.sectionSubtitle}>We're committed to providing the best shopping experience</p>
        </div>
        <div style={styles.featuresGrid}>
          {features.map((feature, index) => (
            <div 
              key={index} 
              style={{...styles.featureCard, animationDelay: `${index * 0.1}s`}}
              className="feature-card"
            >
              <div style={styles.featureIcon}>{feature.icon}</div>
              <h3 style={styles.featureTitle}>{feature.title}</h3>
              <p style={styles.featureDescription}>{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div style={styles.statsSection}>
        <div style={styles.statsContainer}>
          {stats.map((stat, index) => (
            <div key={index} style={styles.statItem}>
              <div style={styles.statValue}>{stat.value}</div>
              <div style={styles.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div style={styles.ctaSection}>
        <div style={styles.ctaCard}>
          <div style={styles.ctaContent}>
            <h2 style={styles.ctaTitle}>Ready to Start Shopping?</h2>
            <p style={styles.ctaDescription}>
              Join thousands of satisfied customers and experience shopping like never before.
            </p>
            <div style={styles.ctaButtons}>
              <button 
                style={styles.ctaPrimary}
                onClick={() => nav('/register')}
              >
                Create Account
              </button>
              <button 
                style={styles.ctaSecondary}
                onClick={() => nav('/login')}
              >
                Sign In
              </button>
            </div>
          </div>
          <div style={styles.ctaImage}>
            <span style={styles.ctaEmoji}>🎉</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer style={styles.footer}>
        
        
          <p>&copy; 2026 StoreHub. All rights reserved.</p>
        
      </footer>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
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
        
        .feature-card {
          animation: fadeInUp 0.6s ease forwards;
          opacity: 0;
        }
        
        @media (max-width: 768px) {
          .feature-card {
            animation: none;
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#ffffff',
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
  },
  navbar: {
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderBottom: '1px solid #eaeaea',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
  },
  navContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '1rem 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    fontSize: '1.5rem',
    fontWeight: 'bold',
  },
  logoIcon: {
    fontSize: '1.8rem',
  },
  logoText: {
    color: '#1a1a1a',
  },
  logoAccent: {
    color: '#f97316',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  navLink: {
    background: 'none',
    border: 'none',
    fontSize: '0.95rem',
    color: '#4a4a4a',
    cursor: 'pointer',
    padding: '0.5rem 0.75rem',
    transition: 'color 0.2s ease',
    fontFamily: 'inherit',
  },
  navDivider: {
    width: '1px',
    height: '24px',
    backgroundColor: '#e0e0e0',
    margin: '0 0.5rem',
  },
  navButton: {
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
    border: 'none',
  },
  navButtonOutline: {
    backgroundColor: 'transparent',
    border: '1px solid #e0e0e0',
    color: '#4a4a4a',
  },
  navButtonPrimary: {
    backgroundColor: '#f97316',
    color: 'white',
  },
  navButtonDark: {
    backgroundColor: '#1a1a1a',
    color: 'white',
  },
  menuButton: {
    display: 'none',
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    color: '#1a1a1a',
  },
  hero: {
    background: 'linear-gradient(135deg, #fef9f0 0%, #ffffff 100%)',
    padding: '4rem 2rem',
    minHeight: '70vh',
    display: 'flex',
    alignItems: 'center',
  },
  heroContent: {
    maxWidth: '800px',
    margin: '0 auto',
    textAlign: 'center',
    transition: 'opacity 0.6s ease, transform 0.6s ease',
  },
  heroBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: '#fff5eb',
    padding: '0.5rem 1rem',
    borderRadius: '100px',
    fontSize: '0.85rem',
    color: '#f97316',
    marginBottom: '1.5rem',
  },
  heroBadgeIcon: {
    fontSize: '1rem',
  },
  heroTitle: {
    fontSize: '3.5rem',
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: '1rem',
    lineHeight: '1.2',
  },
  heroAccent: {
    color: '#f97316',
    position: 'relative',
    display: 'inline-block',
  },
  heroSubtitle: {
    fontSize: '1.1rem',
    color: '#666666',
    lineHeight: '1.6',
    marginBottom: '2rem',
    maxWidth: '600px',
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  heroButtons: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  primaryButton: {
    backgroundColor: '#f97316',
    color: 'white',
    border: 'none',
    padding: '0.875rem 2rem',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    fontFamily: 'inherit',
  },
  buttonArrow: {
    transition: 'transform 0.2s ease',
    display: 'inline-block',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    color: '#1a1a1a',
    border: '1px solid #e0e0e0',
    padding: '0.875rem 2rem',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  adminHeroButton: {
    backgroundColor: '#1a1a1a',
    color: 'white',
    border: 'none',
    padding: '0.875rem 2rem',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  portalSection: {
    padding: '4rem 2rem',
    backgroundColor: '#f8fafc',
  },
  portalGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '1.5rem',
    maxWidth: '1100px',
    margin: '0 auto',
  },
  portalCard: {
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '2rem',
    boxShadow: '0 20px 45px rgba(15, 23, 42, 0.08)',
    border: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  portalBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#fef2f2',
    color: '#ef4444',
    padding: '0.25rem 0.75rem',
    borderRadius: '999px',
    fontSize: '0.75rem',
    fontWeight: '600',
    letterSpacing: '0.5px',
  },
  portalTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#0f172a',
    margin: 0,
  },
  portalDescription: {
    color: '#475569',
    lineHeight: 1.5,
    margin: 0,
  },
  portalButton: {
    marginTop: 'auto',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '12px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    fontFamily: 'inherit',
    boxShadow: '0 15px 30px rgba(15, 23, 42, 0.12)',
  },
  featuresSection: {
    padding: '5rem 2rem',
    backgroundColor: '#ffffff',
  },
  sectionHeader: {
    textAlign: 'center',
    marginBottom: '3rem',
  },
  sectionTag: {
    display: 'inline-block',
    fontSize: '0.85rem',
    fontWeight: '500',
    color: '#f97316',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '1rem',
  },
  sectionTitle: {
    fontSize: '2.5rem',
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: '0.75rem',
  },
  sectionSubtitle: {
    fontSize: '1rem',
    color: '#666666',
  },
  featuresGrid: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '2rem',
  },
  featureCard: {
    backgroundColor: '#fafafa',
    padding: '2rem',
    borderRadius: '20px',
    textAlign: 'center',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    border: '1px solid #f0f0f0',
  },
  featureIcon: {
    fontSize: '3rem',
    marginBottom: '1rem',
  },
  featureTitle: {
    fontSize: '1.25rem',
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: '0.5rem',
  },
  featureDescription: {
    fontSize: '0.9rem',
    color: '#666666',
    lineHeight: '1.5',
  },
  statsSection: {
    backgroundColor: '#fafafa',
    padding: '3rem 2rem',
  },
  statsContainer: {
    maxWidth: '1000px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: '2rem',
  },
  statItem: {
    textAlign: 'center',
  },
  statValue: {
    fontSize: '2.5rem',
    fontWeight: '700',
    color: '#f97316',
    marginBottom: '0.5rem',
  },
  statLabel: {
    fontSize: '0.9rem',
    color: '#666666',
  },
  ctaSection: {
    padding: '5rem 2rem',
    backgroundColor: '#ffffff',
  },
  ctaCard: {
    maxWidth: '1000px',
    margin: '0 auto',
    backgroundColor: '#1a1a1a',
    borderRadius: '30px',
    padding: '3rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '2rem',
  },
  ctaContent: {
    flex: 1,
  },
  ctaTitle: {
    fontSize: '2rem',
    fontWeight: '700',
    color: 'white',
    marginBottom: '0.75rem',
  },
  ctaDescription: {
    fontSize: '1rem',
    color: '#aaaaaa',
    marginBottom: '1.5rem',
    lineHeight: '1.5',
  },
  ctaButtons: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  ctaPrimary: {
    backgroundColor: '#f97316',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '10px',
    fontSize: '0.95rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  ctaSecondary: {
    backgroundColor: 'transparent',
    color: 'white',
    border: '1px solid #f97316',
    padding: '0.75rem 1.5rem',
    borderRadius: '10px',
    fontSize: '0.95rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  ctaImage: {
    width: '80px',
    height: '80px',
    backgroundColor: 'rgba(249, 115, 22, 0.2)',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaEmoji: {
    fontSize: '3rem',
  },
  footer: {
    backgroundColor: '#fafafa',
    borderTop: '1px solid #eaeaea',
    padding: '3rem 2rem 1.5rem',
  },
  footerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '3rem',
    marginBottom: '2rem',
  },
  footerBrand: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  footerLogo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  footerDescription: {
    fontSize: '0.85rem',
    color: '#666666',
    lineHeight: '1.5',
  },
  footerLinks: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '2rem',
  },
  footerColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    '& h4': {
      fontSize: '0.9rem',
      fontWeight: '600',
      color: '#1a1a1a',
      marginBottom: '0.25rem',
    },
    '& button': {
      background: 'none',
      border: 'none',
      textAlign: 'left',
      fontSize: '0.85rem',
      color: '#666666',
      cursor: 'pointer',
      padding: '0.25rem 0',
      transition: 'color 0.2s ease',
      fontFamily: 'inherit',
    },
  },
  footerBottom: {
    maxWidth: '1200px',
    margin: '0 auto',
    textAlign: 'center',
    paddingTop: '1.5rem',
    borderTop: '1px solid #eaeaea',
    fontSize: '0.8rem',
    color: '#999999',
  },
};

// Add responsive styles
if (typeof window !== 'undefined') {
  const handleResize = () => {
    const isMobile = window.innerWidth <= 768;
    const navLinks = document.querySelector('.nav-links');
    const menuButton = document.querySelector('.menu-button');
    if (navLinks && menuButton) {
      if (isMobile) {
        navLinks.style.display = 'none';
        menuButton.style.display = 'block';
      } else {
        navLinks.style.display = 'flex';
        menuButton.style.display = 'none';
      }
    }
  };
  
  window.addEventListener('resize', handleResize);
  setTimeout(handleResize, 100);
}

export default Home;