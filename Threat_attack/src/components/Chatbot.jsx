import { useMemo, useState } from "react";
import { askGemini } from "../services/gemini";

function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi, I am your security assistant. Ask about attack logs, blocked IPs, or monitoring insights."
    }
  ]);

  const context = useMemo(
    () =>
      "You are a helpful cyber monitoring assistant for a threat dashboard. Keep answers concise, practical, and defensive.",
    []
  );

  const send = async () => {
    const q = input.trim();
    if (!q || loading) return;

    // sanitize outgoing user message locally
    const sanitizeText = (s = "") => {
      if (!s) return "";
      // remove script tags
      s = s.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "");
      // escape special chars
      return s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\"/g, "&quot;")
        .replace(/'/g, "&#39;");
    };

    const safeQ = sanitizeText(q);
    setMessages((prev) => [...prev, { role: "user", text: safeQ }]);
    setInput("");
    setLoading(true);

    try {
      const answer = await askGemini(q, context);
      // sanitize assistant output before rendering
      const safeAnswer = sanitizeText(answer);
      setMessages((prev) => [...prev, { role: "assistant", text: safeAnswer }]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: `Error: ${e.message}` }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    chatButton: {
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 1000,
      background: 'linear-gradient(135deg, #22c55e, #16a34a)',
      border: 'none',
      borderRadius: '50px',
      padding: '12px 24px',
      color: '#000000',
      fontWeight: 'bold',
      fontSize: '14px',
      cursor: 'pointer',
      boxShadow: '0 4px 20px rgba(34, 197, 94, 0.4)',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontFamily: 'inherit'
    },
    chatWindow: {
      position: 'fixed',
      bottom: '100px',
      right: '24px',
      zIndex: 1000,
      width: '380px',
      height: '520px',
      background: 'linear-gradient(180deg, rgba(17, 24, 39, 0.98), rgba(3, 7, 18, 0.99))',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(34, 197, 94, 0.3)',
      borderRadius: '20px',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(34, 197, 94, 0.1)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      animation: 'slideUp 0.3s ease-out'
    },
    chatHeader: {
      padding: '16px 20px',
      background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.15), rgba(22, 163, 74, 0.05))',
      borderBottom: '1px solid rgba(34, 197, 94, 0.2)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    headerTitle: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    headerIcon: {
      width: '32px',
      height: '32px',
      background: 'linear-gradient(135deg, #22c55e, #16a34a)',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '18px'
    },
    headerText: {
      fontSize: '16px',
      fontWeight: 'bold',
      color: '#ffffff'
    },
    headerSub: {
      fontSize: '11px',
      color: '#22c55e',
      marginTop: '2px'
    },
    closeButton: {
      background: 'rgba(255, 255, 255, 0.1)',
      border: 'none',
      borderRadius: '8px',
      width: '28px',
      height: '28px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      color: '#9ca3af',
      fontSize: '18px',
      transition: 'all 0.2s ease'
    },
    messagesContainer: {
      flex: 1,
      overflowY: 'auto',
      padding: '16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    },
    message: (isUser) => ({
      maxWidth: '85%',
      padding: '10px 14px',
      borderRadius: '16px',
      fontSize: '13px',
      lineHeight: '1.5',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      alignSelf: isUser ? 'flex-end' : 'flex-start',
      background: isUser 
        ? 'linear-gradient(135deg, #22c55e, #16a34a)'
        : 'rgba(55, 65, 81, 0.8)',
      color: isUser ? '#000000' : '#ffffff',
      border: isUser ? 'none' : '1px solid rgba(34, 197, 94, 0.2)',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
    }),
    messageTime: (isUser) => ({
      fontSize: '9px',
      color: isUser ? 'rgba(0, 0, 0, 0.5)' : 'rgba(255, 255, 255, 0.5)',
      marginTop: '4px',
      textAlign: 'right'
    }),
    typingIndicator: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      padding: '10px 14px',
      background: 'rgba(55, 65, 81, 0.8)',
      borderRadius: '16px',
      alignSelf: 'flex-start',
      border: '1px solid rgba(34, 197, 94, 0.2)'
    },
    typingDot: {
      width: '6px',
      height: '6px',
      borderRadius: '50%',
      background: '#22c55e',
      animation: 'bounce 1.4s infinite ease-in-out'
    },
    inputContainer: {
      padding: '16px',
      borderTop: '1px solid rgba(34, 197, 94, 0.15)',
      display: 'flex',
      gap: '10px',
      background: 'rgba(0, 0, 0, 0.3)'
    },
    input: {
      flex: 1,
      padding: '10px 14px',
      background: 'rgba(31, 41, 55, 0.8)',
      border: '1px solid rgba(75, 85, 99, 0.5)',
      borderRadius: '12px',
      fontSize: '13px',
      color: '#ffffff',
      outline: 'none',
      transition: 'all 0.2s ease',
      fontFamily: 'inherit'
    },
    sendButton: {
      padding: '8px 20px',
      background: 'linear-gradient(135deg, #22c55e, #16a34a)',
      border: 'none',
      borderRadius: '12px',
      fontSize: '13px',
      fontWeight: '600',
      color: '#000000',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    sendButtonDisabled: {
      opacity: 0.5,
      cursor: 'not-allowed'
    },
    statusDot: {
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      background: '#22c55e',
      animation: 'pulse 2s ease-in-out infinite',
      marginRight: '8px'
    }
  };

  const getTime = () => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        style={styles.chatButton}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.05)';
          e.currentTarget.style.boxShadow = '0 6px 25px rgba(34, 197, 94, 0.5)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = '0 4px 20px rgba(34, 197, 94, 0.4)';
        }}
      >
        <span>🤖</span>
        <span>{open ? "Close Chat" : "Security Chat"}</span>
        {!open && <div style={styles.statusDot} />}
      </button>

      {open && (
        <div style={styles.chatWindow}>
          <div style={styles.chatHeader}>
            <div style={styles.headerTitle}>
              <div style={styles.headerIcon}>🛡️</div>
              <div>
                <div style={styles.headerText}>Gemini Security Assistant</div>
                <div style={styles.headerSub}>Online • AI-powered</div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={styles.closeButton}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 107, 107, 0.2)';
                e.currentTarget.style.color = '#ff6b6b';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.color = '#9ca3af';
              }}
            >
              ✕
            </button>
          </div>

          <div style={styles.messagesContainer}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={styles.message(m.role === "user")}>
                  {m.text}
                </div>
                <div style={styles.messageTime(m.role === "user")}>
                  {getTime()}
                </div>
              </div>
            ))}
            {loading && (
              <div style={styles.typingIndicator}>
                <div style={{...styles.typingDot, animationDelay: '0s'}} />
                <div style={{...styles.typingDot, animationDelay: '0.2s'}} />
                <div style={{...styles.typingDot, animationDelay: '0.4s'}} />
                <span style={{ marginLeft: '8px', fontSize: '11px', color: '#9ca3af' }}>
                  Analyzing...
                </span>
              </div>
            )}
          </div>

          <div style={styles.inputContainer}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") send();
              }}
              placeholder="Ask about threats, IPs, or security..."
              style={styles.input}
              onFocus={(e) => e.target.style.borderColor = '#22c55e'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(75, 85, 99, 0.5)'}
            />
            <button
              onClick={send}
              disabled={loading}
              style={{
                ...styles.sendButton,
                ...(loading ? styles.sendButtonDisabled : {})
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.transform = 'scale(1.02)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(34, 197, 94, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <span>📤</span>
              <span>Send</span>
            </button>
          </div>
        </div>
      )}

      <style>{`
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
        
        @keyframes bounce {
          0%, 60%, 100% {
            transform: translateY(0);
          }
          30% {
            transform: translateY(-6px);
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.5;
            transform: scale(1.2);
          }
        }
        
        /* Custom scrollbar for messages */
        .messages-container::-webkit-scrollbar {
          width: 4px;
        }
        
        .messages-container::-webkit-scrollbar-track {
          background: rgba(31, 41, 55, 0.5);
          border-radius: 2px;
        }
        
        .messages-container::-webkit-scrollbar-thumb {
          background: #22c55e;
          border-radius: 2px;
        }
        
        .messages-container::-webkit-scrollbar-thumb:hover {
          background: #16a34a;
        }
      `}</style>
    </>
  );
}

export default Chatbot;