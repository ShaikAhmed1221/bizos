import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { authAPI } from "../../api";
import toast from "react-hot-toast";

const LoginPage = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Prevent body scroll when component mounts
  useEffect(() => {
    document.body.style.overflow = "hidden";
    document.body.style.height = "100vh";
    document.documentElement.style.height = "100vh";

    return () => {
      document.body.style.overflow = "";
      document.body.style.height = "";
      document.documentElement.style.height = "";
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await authAPI.login({
        email: form.email,
        password: form.password,
      });

      const { token, owner } = res.data;

      login(token, owner);

      toast.success("Login successful 🚀");

      navigate("/dashboard");
    } catch (err) {
      console.error(err);

      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const [focusedField, setFocusedField] = useState(null);
  const [buttonHovered, setButtonHovered] = useState(false);

  const styles = {
    container: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: "100vw",
      height: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      margin: 0,
      padding: 0,
      overflow: "hidden",
    },
    card: {
      display: "flex",
      width: "calc(100% - 40px)",
      maxWidth: 1000,
      height: "auto",
      maxHeight: "calc(100% - 40px)",
      background: "#fff",
      borderRadius: 24,
      overflow: "hidden",
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
    },
    leftSection: {
      flex: 1,
      background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
      padding: "40px 32px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      position: "relative",
      overflow: "hidden",
    },
    leftContent: {
      position: "relative",
      zIndex: 2,
    },
    brandIcon: {
      fontSize: 52,
      marginBottom: 20,
    },
    brandTitle: {
      fontSize: 30,
      fontWeight: 700,
      color: "#fff",
      marginBottom: 10,
      letterSpacing: "-0.5px",
    },
    brandTagline: {
      fontSize: 14,
      color: "rgba(255, 255, 255, 0.9)",
      lineHeight: 1.4,
      marginBottom: 28,
    },
    featureList: {
      listStyle: "none",
      padding: 0,
      margin: 0,
    },
    featureItem: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      marginBottom: 14,
      color: "#fff",
      fontSize: 13,
    },
    featureIcon: {
      fontSize: 18,
      minWidth: 24,
    },
    decorationCircle: {
      position: "absolute",
      width: 180,
      height: 180,
      borderRadius: "50%",
      background: "rgba(255, 255, 255, 0.1)",
      bottom: -60,
      right: -60,
      zIndex: 1,
    },
    decorationCircle2: {
      position: "absolute",
      width: 100,
      height: 100,
      borderRadius: "50%",
      background: "rgba(255, 255, 255, 0.08)",
      top: -40,
      left: -40,
      zIndex: 1,
    },
    rightSection: {
      flex: 1,
      padding: "40px 36px",
      background: "#fff",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
    },
    loginHeader: {
      textAlign: "center",
      marginBottom: 28,
    },
    loginIcon: {
      fontSize: 36,
      marginBottom: 10,
    },
    loginTitle: {
      fontSize: 24,
      fontWeight: 700,
      color: "#1e293b",
      marginBottom: 4,
    },
    loginSubtitle: {
      color: "#64748b",
      fontSize: 13,
    },
    formGroup: {
      marginBottom: 18,
    },
    label: {
      display: "block",
      fontSize: 12,
      fontWeight: 600,
      color: "#374151",
      marginBottom: 5,
    },
    input: {
      width: "100%",
      padding: "11px 14px",
      border: "1px solid #e2e8f0",
      borderRadius: 10,
      fontSize: 13,
      outline: "none",
      transition: "all 0.2s ease",
      backgroundColor: "#f8fafc",
      boxSizing: "border-box",
    },
    button: {
      width: "100%",
      background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
      color: "#fff",
      border: "none",
      borderRadius: 10,
      padding: "11px 0",
      fontSize: 14,
      fontWeight: 600,
      cursor: "pointer",
      transition: "all 0.2s ease",
      marginTop: 6,
      marginBottom: 16,
    },
    footer: {
      textAlign: "center",
      fontSize: 11,
      color: "#94a3b8",
      marginTop: 0,
    },
    demoCredentials: {
      padding: "8px 12px",
      background: "#f8fafc",
      borderRadius: 8,
      fontSize: 10,
      textAlign: "center",
      color: "#64748b",
      border: "1px solid #e2e8f0",
      marginBottom: 12,
    },
    demoText: {
      fontWeight: 600,
      color: "#6366f1",
      marginBottom: 4,
      fontSize: 10,
    },
    credRow: {
      display: "flex",
      justifyContent: "center",
      gap: 12,
      fontSize: 10,
      fontFamily: "monospace",
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Left Section - Branding & Features */}
        <div style={styles.leftSection}>
          <div style={styles.decorationCircle} />
          <div style={styles.decorationCircle2} />
          <div style={styles.leftContent}>
            <div style={styles.brandIcon}>🏢✨</div>
            <h1 style={styles.brandTitle}>BizOS</h1>
            <p style={styles.brandTagline}>
              Complete Business Management Solution
            </p>

            <ul style={styles.featureList}>
              <li style={styles.featureItem}>
                <span style={styles.featureIcon}>📊</span>
                <span>Real-time Dashboard & Analytics</span>
              </li>
              <li style={styles.featureItem}>
                <span style={styles.featureIcon}>👥</span>
                <span>Employee Management</span>
              </li>
              <li style={styles.featureItem}>
                <span style={styles.featureIcon}>💰</span>
                <span>Revenue Tracking & Invoicing</span>
              </li>
              <li style={styles.featureItem}>
                <span style={styles.featureIcon}>📦</span>
                <span>Inventory & Stock Management</span>
              </li>
              <li style={styles.featureItem}>
                <span style={styles.featureIcon}>🔒</span>
                <span>Secure Owner Portal</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Section - Login Form */}
        <div style={styles.rightSection}>
          <div style={styles.loginHeader}>
            <div style={styles.loginIcon}>🔐</div>
            <h2 style={styles.loginTitle}>Welcome Back</h2>
            <p style={styles.loginSubtitle}>Login to access your dashboard</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                placeholder="owner@business.com"
                style={{
                  ...styles.input,
                  ...(focusedField === "email" && {
                    borderColor: "#6366f1",
                    boxShadow: "0 0 0 3px rgba(99, 102, 241, 0.1)",
                    backgroundColor: "#fff",
                  }),
                }}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Password</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                onFocus={() => setFocusedField("password")}
                onBlur={() => setFocusedField(null)}
                placeholder="••••••••"
                style={{
                  ...styles.input,
                  ...(focusedField === "password" && {
                    borderColor: "#6366f1",
                    boxShadow: "0 0 0 3px rgba(99, 102, 241, 0.1)",
                    backgroundColor: "#fff",
                  }),
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                ...styles.button,
                ...(loading && { opacity: 0.7, cursor: "not-allowed" }),
                ...(buttonHovered &&
                  !loading && {
                    transform: "translateY(-1px)",
                    boxShadow: "0 10px 20px -5px rgba(99, 102, 241, 0.4)",
                  }),
              }}
              onMouseEnter={() => setButtonHovered(true)}
              onMouseLeave={() => setButtonHovered(false)}
            >
              {loading ? "Authenticating..." : "Login to BizOS"}
            </button>
          </form>

          <div style={styles.demoCredentials}>
            <div style={styles.demoText}>Demo Credentials</div>
            <div style={styles.credRow}>
              <span>📧 owner@business.com</span>
              <span>🔑 demo123</span>
            </div>
          </div>

          <p style={styles.footer}>
            🔒 Secure owner-only portal • End-to-end encrypted
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
