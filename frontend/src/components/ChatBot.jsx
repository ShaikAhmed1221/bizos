import { useState, useRef, useEffect } from "react";
import { aiAPI } from "../api";

// ── Suggested prompts shown on first open ─────────────
const SUGGESTIONS = [
  "How many employees are present today?",
  "What is my revenue this month?",
  "Which products are low on stock?",
  "How many unpaid invoices do I have?",
  "Show me recent bills",
  "How many employees are absent today?",
];

// ── Simple markdown-like formatter ────────────────────
const formatMessage = (text) => {
  if (!text) return "";
  return text.split("\n").map((line, i) => {
    if (line.startsWith("- ") || line.startsWith("• ")) {
      return (
        <li key={i} style={{ marginLeft: 16, marginBottom: 3 }}>
          {line.replace(/^[-•]\s/, "")}
        </li>
      );
    }
    if (line.startsWith("**") && line.endsWith("**")) {
      return (
        <strong key={i} style={{ display: "block", marginTop: 6 }}>
          {line.replace(/\*\*/g, "")}
        </strong>
      );
    }
    if (line.trim() === "") return <br key={i} />;
    return (
      <span key={i} style={{ display: "block" }}>
        {line}
      </span>
    );
  });
};

// ── Typing dots animation ─────────────────────────────
const TypingDots = () => (
  <div
    style={{ display: "flex", gap: 4, alignItems: "center", padding: "4px 0" }}
  >
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        style={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: "#6366f1",
          animation: "bounce 1.2s infinite",
          animationDelay: `${i * 0.2}s`,
        }}
      />
    ))}
    <style>{`
      @keyframes bounce {
        0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
        40% { transform: translateY(-6px); opacity: 1; }
      }
      @keyframes slideUp {
        from { opacity: 0; transform: translateY(16px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes popIn {
        from { opacity: 0; transform: scale(0.85) translateY(10px); }
        to   { opacity: 1; transform: scale(1) translateY(0); }
      }
      @keyframes pulse-ring {
        0%   { transform: scale(1);   opacity: 0.6; }
        100% { transform: scale(1.5); opacity: 0; }
      }
    `}</style>
  </div>
);

// ── Single message bubble ─────────────────────────────
const MessageBubble = ({ msg }) => {
  const isUser = msg.role === "user";
  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: 14,
        animation: "slideUp 0.25s ease",
      }}
    >
      {!isUser && (
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            flexShrink: 0,
            marginRight: 8,
            marginTop: 2,
            boxShadow: "0 2px 8px rgba(99,102,241,0.3)",
          }}
        >
          🤖
        </div>
      )}
      <div
        style={{
          maxWidth: "78%",
          background: isUser
            ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
            : "#fff",
          color: isUser ? "#fff" : "#1e293b",
          padding: "10px 14px",
          borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
          fontSize: 13.5,
          lineHeight: 1.6,
          boxShadow: isUser
            ? "0 4px 12px rgba(99,102,241,0.3)"
            : "0 2px 8px rgba(0,0,0,0.08)",
          border: isUser ? "none" : "1px solid #f1f5f9",
        }}
      >
        {isUser ? msg.content : formatMessage(msg.content)}
        <div
          style={{
            fontSize: 10,
            marginTop: 4,
            opacity: 0.6,
            textAlign: "right",
          }}
        >
          {new Date(msg.timestamp).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      </div>
      {isUser && (
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: "50%",
            background: "#f1f5f9",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            flexShrink: 0,
            marginLeft: 8,
            marginTop: 2,
          }}
        >
          👤
        </div>
      )}
    </div>
  );
};

// ── Main ChatBot Component ────────────────────────────
const ChatBot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasNotif, setHasNotif] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setHasNotif(false);
    }
  }, [open]);

  const sendMessage = async (text) => {
    const messageText = text || input.trim();
    if (!messageText || loading) return;

    const userMsg = {
      role: "user",
      content: messageText,
      timestamp: Date.now(),
    };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      // Build history for context (last 6 messages only to save tokens)
      const history = newMessages
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const { data } = await aiAPI.chat(messageText, history.slice(0, -1));

      const botMsg = {
        role: "assistant",
        content: data.reply,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const errMsg = {
        role: "assistant",
        content:
          "⚠️ Sorry, I could not connect to the AI service. Please check your API key in the backend `.env` file.",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => setMessages([]);

  const isFirstOpen = messages.length === 0;

  return (
    <>
      {/* ── Floating Button ── */}
      <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 9999 }}>
        {/* Pulse ring when notification */}
        {hasNotif && !open && (
          <div
            style={{
              position: "absolute",
              inset: -4,
              borderRadius: "50%",
              background: "rgba(99,102,241,0.4)",
              animation: "pulse-ring 1.5s infinite",
            }}
          />
        )}
        <button
          onClick={() => setOpen((o) => !o)}
          title="BizBot AI Assistant"
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: open
              ? "#ef4444"
              : "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: open ? 22 : 26,
            boxShadow: "0 8px 24px rgba(99,102,241,0.45)",
            transition: "all 0.25s ease",
            transform: open ? "rotate(0deg)" : "rotate(0deg)",
            color: "#fff",
          }}
        >
          {open ? "✕" : "🤖"}
        </button>

        {/* Notification badge */}
        {hasNotif && !open && (
          <div
            style={{
              position: "absolute",
              top: -2,
              right: -2,
              width: 18,
              height: 18,
              borderRadius: "50%",
              background: "#ef4444",
              color: "#fff",
              fontSize: 10,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid #fff",
            }}
          >
            1
          </div>
        )}
      </div>

      {/* ── Chat Window ── */}
      {open && (
        <div
          style={{
            position: "fixed",
            bottom: 96,
            right: 28,
            width: 380,
            height: 560,
            background: "#fff",
            borderRadius: 20,
            boxShadow:
              "0 24px 60px rgba(0,0,0,0.18), 0 0 0 1px rgba(99,102,241,0.1)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            zIndex: 9998,
            animation: "popIn 0.25s ease",
          }}
        >
          {/* Header */}
          <div
            style={{
              background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
              padding: "16px 18px",
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
              }}
            >
              🤖
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>
                BizBot
              </div>
              <div
                style={{
                  color: "rgba(255,255,255,0.8)",
                  fontSize: 12,
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <div
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "#4ade80",
                  }}
                />
                AI Business Assistant · Live Data
              </div>
            </div>
            {messages.length > 0 && (
              <button
                onClick={clearChat}
                title="Clear chat"
                style={{
                  background: "rgba(255,255,255,0.15)",
                  border: "none",
                  color: "#fff",
                  borderRadius: 8,
                  padding: "4px 10px",
                  fontSize: 12,
                  cursor: "pointer",
                }}
              >
                Clear
              </button>
            )}
          </div>

          {/* Messages Area */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "16px 14px",
              background: "#f8fafc",
            }}
          >
            {/* Welcome state */}
            {isFirstOpen && (
              <div style={{ animation: "slideUp 0.3s ease" }}>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #e2e8f0",
                    borderRadius: 16,
                    padding: "16px 18px",
                    marginBottom: 16,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                  }}
                >
                  <div style={{ fontSize: 22, marginBottom: 8 }}>👋</div>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: 14,
                      color: "#1e293b",
                      marginBottom: 6,
                    }}
                  >
                    Hi! I'm BizBot
                  </div>
                  <div
                    style={{ fontSize: 13, color: "#64748b", lineHeight: 1.6 }}
                  >
                    I have access to your live business data — employees, stock,
                    billing, invoices and more. Ask me anything!
                  </div>
                </div>

                {/* Suggestion chips */}
                <div style={{ marginBottom: 8 }}>
                  <div
                    style={{
                      fontSize: 11,
                      color: "#94a3b8",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: ".06em",
                      marginBottom: 10,
                    }}
                  >
                    Try asking
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        onClick={() => sendMessage(s)}
                        style={{
                          background: "#fff",
                          border: "1px solid #e2e8f0",
                          borderRadius: 20,
                          padding: "6px 12px",
                          fontSize: 12,
                          color: "#4f46e5",
                          cursor: "pointer",
                          fontWeight: 500,
                          transition: "all 0.15s",
                          boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = "#eef2ff";
                          e.target.style.borderColor = "#6366f1";
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = "#fff";
                          e.target.style.borderColor = "#e2e8f0";
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Message list */}
            {messages.map((msg, i) => (
              <MessageBubble key={i} msg={msg} />
            ))}

            {/* Typing indicator */}
            {loading && (
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                  marginBottom: 14,
                  animation: "slideUp 0.2s ease",
                }}
              >
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 14,
                    flexShrink: 0,
                  }}
                >
                  🤖
                </div>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #f1f5f9",
                    borderRadius: "18px 18px 18px 4px",
                    padding: "10px 16px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                  }}
                >
                  <TypingDots />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div
            style={{
              padding: "12px 14px",
              background: "#fff",
              borderTop: "1px solid #f1f5f9",
              display: "flex",
              gap: 10,
              alignItems: "flex-end",
            }}
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about employees, stock, revenue..."
              rows={1}
              disabled={loading}
              style={{
                flex: 1,
                padding: "10px 14px",
                border: "1.5px solid #e2e8f0",
                borderRadius: 14,
                fontSize: 13.5,
                fontFamily: "inherit",
                resize: "none",
                outline: "none",
                lineHeight: 1.5,
                maxHeight: 100,
                overflowY: "auto",
                transition: "border-color 0.15s",
                background: loading ? "#f8fafc" : "#fff",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#6366f1";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e2e8f0";
              }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              title="Send (Enter)"
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                background:
                  loading || !input.trim()
                    ? "#e2e8f0"
                    : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                border: "none",
                cursor: loading || !input.trim() ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
                flexShrink: 0,
                boxShadow:
                  loading || !input.trim()
                    ? "none"
                    : "0 4px 12px rgba(99,102,241,0.35)",
                transition: "all 0.2s",
              }}
            >
              {loading ? (
                <div
                  style={{
                    width: 16,
                    height: 16,
                    border: "2px solid #94a3b8",
                    borderTop: "2px solid #6366f1",
                    borderRadius: "50%",
                    animation: "spin 0.7s linear infinite",
                  }}
                />
              ) : (
                <span
                  style={{
                    color: !input.trim() ? "#94a3b8" : "#fff",
                    marginLeft: 2,
                  }}
                >
                  ➤
                </span>
              )}
            </button>
          </div>

          {/* Footer hint */}
          <div
            style={{
              textAlign: "center",
              fontSize: 11,
              color: "#cbd5e1",
              padding: "6px 0 10px",
              background: "#fff",
            }}
          >
            Press Enter to send · Shift+Enter for new line
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};

export default ChatBot;
