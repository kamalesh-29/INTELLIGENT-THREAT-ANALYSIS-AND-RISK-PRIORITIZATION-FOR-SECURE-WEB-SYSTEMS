import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { askGemini } from "../services/gemini";

function Prevention() {
  const [attackLog, setAttackLog] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generatePrevention = async () => {
    const input = attackLog.trim();
    if (!input) {
      setError("Please enter attack log details.");
      return;
    }

    setError("");
    setLoading(true);

    const prompt = [
      "You are a cybersecurity prevention assistant.",
      "Given the attack log below, provide practical prevention steps.",
      "Return concise output with sections:",
      "1) Attack Summary",
      "2) Immediate Actions",
      "3) Long-term Prevention",
      "4) Monitoring Rules to Add",
      "",
      "Attack log:",
      input,
    ].join("\n");

    try {
      const ans = await askGemini(prompt);
      setResponse(ans);
    } catch (e) {
      setError(e.message || "Failed to get prevention steps");
      setResponse("");
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0a 0%, #000000 100%)',
      padding: '32px',
      position: 'relative',
      overflow: 'auto'
    },
    bgGrid: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(34, 197, 94, 0.08) 1px, transparent 1px)',
      backgroundSize: '40px 40px',
      pointerEvents: 'none',
      zIndex: 0
    },
    content: {
      position: 'relative',
      zIndex: 1,
      maxWidth: '1200px',
      margin: '0 auto'
    },
    header: {
      marginBottom: '32px'
    },
    title: {
      fontSize: '32px',
      fontWeight: 'bold',
      background: 'linear-gradient(135deg, #ffffff 0%, #22c55e 100%)',
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
      marginBottom: '8px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    subtitle: {
      color: '#9ca3af',
      fontSize: '14px'
    },
    inputCard: {
      background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.95), rgba(3, 7, 18, 0.98))',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(34, 197, 94, 0.2)',
      borderRadius: '20px',
      padding: '28px',
      marginBottom: '24px',
      transition: 'all 0.3s ease'
    },
    label: {
      display: 'block',
      fontSize: '16px',
      fontWeight: '600',
      color: '#e5e7eb',
      marginBottom: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    textarea: {
      width: '100%',
      minHeight: '160px',
      padding: '16px',
      background: 'rgba(0, 0, 0, 0.5)',
      border: '1px solid rgba(75, 85, 99, 0.5)',
      borderRadius: '12px',
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: 'monospace',
      lineHeight: '1.6',
      resize: 'vertical',
      outline: 'none',
      transition: 'all 0.3s ease',
      boxSizing: 'border-box'
    },
    buttonContainer: {
      marginTop: '20px'
    },
    button: {
      padding: '12px 28px',
      background: 'linear-gradient(90deg, #059669, #10b981)',
      border: 'none',
      borderRadius: '12px',
      fontSize: '15px',
      fontWeight: '600',
      color: '#000000',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px'
    },
    buttonDisabled: {
      opacity: 0.6,
      cursor: 'not-allowed'
    },
    errorMessage: {
      marginTop: '16px',
      padding: '12px 16px',
      background: 'rgba(239, 68, 68, 0.1)',
      border: '1px solid rgba(239, 68, 68, 0.3)',
      borderRadius: '12px',
      color: '#ff6b6b',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    resultCard: {
      background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.95), rgba(3, 7, 18, 0.98))',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(34, 197, 94, 0.2)',
      borderRadius: '20px',
      overflow: 'hidden'
    },
    resultHeader: {
      padding: '20px 28px',
      borderBottom: '1px solid rgba(34, 197, 94, 0.15)',
      background: 'rgba(0,0,0,0.3)',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    resultTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#22c55e',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    resultContent: {
      padding: '28px',
      maxHeight: '500px',
      overflowY: 'auto'
    },
    responseText: {
      color: '#e5e7eb',
      fontSize: '14px',
      lineHeight: '1.8',
      fontFamily: 'monospace',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word'
    },
    emptyState: {
      textAlign: 'center',
      padding: '48px',
      color: '#6b7280'
    },
    emptyIcon: {
      fontSize: '48px',
      marginBottom: '16px',
      opacity: 0.5
    },
    emptyText: {
      fontSize: '14px',
      marginBottom: '8px'
    },
    emptySubtext: {
      fontSize: '12px',
      color: '#4b5563'
    },
    loadingContainer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '12px',
      padding: '40px'
    },
    spinner: {
      width: '24px',
      height: '24px',
      border: '2px solid rgba(34, 197, 94, 0.2)',
      borderTopColor: '#22c55e',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },
    footer: {
      marginTop: '32px',
      paddingTop: '24px',
      borderTop: '1px solid rgba(255,255,255,0.05)',
      textAlign: 'center'
    },
    footerText: {
      fontSize: '11px',
      color: '#6b7280',
      marginBottom: '8px'
    },
    windowsNote: {
      fontSize: '10px',
      color: '#4b5563',
      marginTop: '12px',
      letterSpacing: '0.5px'
    },
    exampleBox: {
      marginTop: '12px',
      padding: '12px',
      background: 'rgba(34, 197, 94, 0.05)',
      borderRadius: '8px',
      fontSize: '12px',
      color: '#9ca3af',
      fontFamily: 'monospace'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.bgGrid} />
      
      <div style={styles.content}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>
            <ShieldCheck size={38} color="#22c55e" style={{marginRight: 8}} /> Attack Prevention Advisor
          </h1>
          <p style={styles.subtitle}>
            AI-powered security recommendations and prevention strategies
          </p>
        </div>

        {/* Input Card */}
        <div style={styles.inputCard}>
          <div style={styles.label}>
            <span>📝</span> Paste Attack Log
          </div>
          <textarea
            value={attackLog}
            onChange={(e) => setAttackLog(e.target.value)}
            placeholder="Example: 2026-03-22 12:11:00 | IP: 10.0.0.4 | SQL Injection | Blocked"
            style={styles.textarea}
            onFocus={(e) => e.target.style.borderColor = '#22c55e'}
            onBlur={(e) => e.target.style.borderColor = 'rgba(75, 85, 99, 0.5)'}
          />
          
          <div style={styles.exampleBox}>
            💡 Example: 2026-03-22 12:11:00 | IP: 192.168.1.100 | SQL Injection | Blocked
          </div>

          <div style={styles.buttonContainer}>
            <button
              onClick={generatePrevention}
              disabled={loading}
              style={{
                ...styles.button,
                ...(loading ? styles.buttonDisabled : {})
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 10px 20px -5px rgba(16, 185, 129, 0.4)';
                }
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = 'none';
              }}
            >
              {loading ? (
                <>
                  <div style={styles.spinner} />
                  Generating Prevention Steps...
                </>
              ) : (
                <>
                  <span>🤖</span> Get Prevention Steps
                </>
              )}
            </button>
          </div>

          {error && (
            <div style={styles.errorMessage}>
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Result Card */}
        <div style={styles.resultCard}>
          <div style={styles.resultHeader}>
            <div style={styles.resultTitle}>
              <span>🔒</span> Recommended Prevention
            </div>
          </div>
          
          <div style={styles.resultContent}>
            {loading ? (
              <div style={styles.loadingContainer}>
                <div style={styles.spinner} />
                <span style={{ color: '#9ca3af' }}>Analyzing attack pattern...</span>
              </div>
            ) : response ? (
              <div style={styles.responseText}>
                {response.split('\n').map((line, i) => {
                  if (line.startsWith('1)') || line.startsWith('2)') || line.startsWith('3)') || line.startsWith('4)')) {
                    return (
                      <div key={i} style={{ marginTop: i > 0 ? '20px' : '0', marginBottom: '8px' }}>
                        <span style={{ color: '#22c55e', fontWeight: 'bold', fontSize: '16px' }}>{line}</span>
                      </div>
                    );
                  }
                  if (line.startsWith('-') || line.startsWith('•')) {
                    return (
                      <div key={i} style={{ marginLeft: '20px', marginBottom: '6px', color: '#c0c0c0' }}>
                        {line}
                      </div>
                    );
                  }
                  if (line.trim() === '') {
                    return <div key={i} style={{ height: '8px' }} />;
                  }
                  return <div key={i} style={{ marginBottom: '4px' }}>{line}</div>;
                })}
              </div>
            ) : (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>🤖</div>
                <div style={styles.emptyText}>No prevention steps yet</div>
                <div style={styles.emptySubtext}>
                  Enter an attack log and click "Get Prevention Steps" to receive AI-powered security recommendations
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <div style={styles.footerText}>
            🤖 AI-powered by Gemini • 🛡️ Real-time prevention strategies • 🔒 Security best practices
          </div>
          <div style={styles.windowsNote}>
            Activate Windows • Go to Settings to activate Windows
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        * {
          box-sizing: border-box;
        }
        
        /* Custom scrollbar for result content */
        ::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        
        ::-webkit-scrollbar-track {
          background: rgba(31, 41, 55, 0.5);
          border-radius: 3px;
        }
        
        ::-webkit-scrollbar-thumb {
          background: #22c55e;
          border-radius: 3px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: #16a34a;
        }
      `}</style>
    </div>
  );
}

export default Prevention;