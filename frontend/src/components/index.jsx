import { useState } from "react";

// ── StatCard ──────────────────────────────────────────
export const StatCard = ({ title, value, icon, color = "#6366f1", sub }) => (
  <div
    style={{
      background: "#fff",
      border: "1px solid #e2e8f0",
      borderRadius: 10,
      padding: "20px 24px",
      display: "flex",
      alignItems: "flex-start",
      gap: 16,
    }}
  >
    <div
      style={{
        background: color + "18",
        borderRadius: 8,
        padding: 12,
        fontSize: 22,
      }}
    >
      {icon}
    </div>
    <div>
      <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>
        {title}
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: "#1e293b" }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
          {sub}
        </div>
      )}
    </div>
  </div>
);

// ── PageHeader ────────────────────────────────────────
export const PageHeader = ({ title, sub, action }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 24,
    }}
  >
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: "#1e293b" }}>
        {title}
      </h1>
      {sub && (
        <p style={{ color: "#64748b", marginTop: 4, fontSize: 14 }}>{sub}</p>
      )}
    </div>
    {action}
  </div>
);

// ── Button ────────────────────────────────────────────
export const Button = ({
  children,
  onClick,
  variant = "primary",
  type = "button",
  disabled,
  style: extra,
}) => {
  const base = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "9px 18px",
    borderRadius: 7,
    fontWeight: 500,
    fontSize: 14,
    cursor: disabled ? "not-allowed" : "pointer",
    border: "none",
    transition: "opacity .15s",
    opacity: disabled ? 0.6 : 1,
    ...extra,
  };
  const variants = {
    primary: { background: "#6366f1", color: "#fff" },
    danger: { background: "#dc2626", color: "#fff" },
    secondary: {
      background: "#f1f5f9",
      color: "#334155",
      border: "1px solid #e2e8f0",
    },
    success: { background: "#16a34a", color: "#fff" },
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{ ...base, ...variants[variant] }}
    >
      {children}
    </button>
  );
};

// ── Input ─────────────────────────────────────────────
export const Input = ({ label, error, ...props }) => (
  <div style={{ marginBottom: 16 }}>
    {label && (
      <label
        style={{
          display: "block",
          fontSize: 13,
          fontWeight: 500,
          color: "#374151",
          marginBottom: 6,
        }}
      >
        {label}
      </label>
    )}
    <input
      style={{
        width: "100%",
        padding: "9px 12px",
        border: `1px solid ${error ? "#dc2626" : "#d1d5db"}`,
        borderRadius: 7,
        fontSize: 14,
        outline: "none",
        background: "#fff",
      }}
      {...props}
    />
    {error && (
      <p style={{ color: "#dc2626", fontSize: 12, marginTop: 4 }}>{error}</p>
    )}
  </div>
);

// ── Select ────────────────────────────────────────────
export const Select = ({ label, options, error, ...props }) => (
  <div style={{ marginBottom: 16 }}>
    {label && (
      <label
        style={{
          display: "block",
          fontSize: 13,
          fontWeight: 500,
          color: "#374151",
          marginBottom: 6,
        }}
      >
        {label}
      </label>
    )}
    <select
      style={{
        width: "100%",
        padding: "9px 12px",
        border: `1px solid ${error ? "#dc2626" : "#d1d5db"}`,
        borderRadius: 7,
        fontSize: 14,
        outline: "none",
        background: "#fff",
      }}
      {...props}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
    {error && (
      <p style={{ color: "#dc2626", fontSize: 12, marginTop: 4 }}>{error}</p>
    )}
  </div>
);

// ── DataTable ─────────────────────────────────────────
export const DataTable = ({ columns, data, emptyMsg = "No records found" }) => (
  <div
    style={{
      background: "#fff",
      borderRadius: 10,
      border: "1px solid #e2e8f0",
      overflow: "hidden",
    }}
  >
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr style={{ background: "#f8fafc" }}>
          {columns.map((col) => (
            <th
              key={col.key}
              style={{
                padding: "12px 16px",
                textAlign: "left",
                fontSize: 12,
                fontWeight: 600,
                color: "#64748b",
                textTransform: "uppercase",
                letterSpacing: ".05em",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.length === 0 ? (
          <tr>
            <td
              colSpan={columns.length}
              style={{ padding: 40, textAlign: "center", color: "#94a3b8" }}
            >
              {emptyMsg}
            </td>
          </tr>
        ) : (
          data.map((row, i) => (
            <tr
              key={row._id || i}
              style={{ borderBottom: "1px solid #f1f5f9" }}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  style={{
                    padding: "12px 16px",
                    fontSize: 14,
                    color: "#374151",
                  }}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

// ── Modal ─────────────────────────────────────────────
export const Modal = ({ open, title, onClose, children }) => {
  if (!open) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.4)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 12,
          padding: 28,
          minWidth: 400,
          maxWidth: 600,
          width: "90%",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 600 }}>{title}</h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: 20,
              cursor: "pointer",
              color: "#64748b",
            }}
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ── LoadingSpinner ─────────────────────────────────────
export const LoadingSpinner = ({ text = "Loading..." }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: 60,
      gap: 12,
      color: "#64748b",
    }}
  >
    <div
      style={{
        width: 36,
        height: 36,
        border: "3px solid #e2e8f0",
        borderTop: "3px solid #6366f1",
        borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
      }}
    />
    <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
    <span style={{ fontSize: 14 }}>{text}</span>
  </div>
);

// ── Badge ─────────────────────────────────────────────
export const Badge = ({ status }) => (
  <span className={`badge-${status}`}>{status}</span>
);

// ── SearchBar ─────────────────────────────────────────
export const SearchBar = ({ value, onChange, placeholder }) => (
  <input
    type="search"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder || "Search..."}
    style={{
      padding: "9px 14px",
      border: "1px solid #d1d5db",
      borderRadius: 7,
      fontSize: 14,
      width: 260,
      outline: "none",
    }}
  />
);
