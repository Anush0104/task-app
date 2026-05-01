// ─── Reusable form primitives ─────────────────────────────────────────────────

export const Field = ({ label, children }) => (
  <div style={{ marginBottom: "1rem" }}>
    <label
      style={{
        display: "block",
        fontSize: 13,
        fontWeight: 500,
        color: "var(--color-text-secondary)",
        marginBottom: 6,
        fontFamily: "var(--font-sans)",
      }}
    >
      {label}
    </label>
    {children}
  </div>
);

export const Input = (props) => (
  <input
    {...props}
    style={{
      width: "100%",
      boxSizing: "border-box",
      padding: "8px 12px",
      borderRadius: 8,
      border: "0.5px solid var(--color-border-secondary)",
      background: "var(--color-background-primary)",
      color: "var(--color-text-primary)",
      fontSize: 14,
      fontFamily: "var(--font-sans)",
      outline: "none",
      ...(props.style || {}),
    }}
  />
);

export const Select = ({ children, ...props }) => (
  <select
    {...props}
    style={{
      width: "100%",
      boxSizing: "border-box",
      padding: "8px 12px",
      borderRadius: 8,
      border: "0.5px solid var(--color-border-secondary)",
      background: "var(--color-background-primary)",
      color: "var(--color-text-primary)",
      fontSize: 14,
      fontFamily: "var(--font-sans)",
      outline: "none",
      cursor: "pointer",
      ...(props.style || {}),
    }}
  >
    {children}
  </select>
);

export const Textarea = (props) => (
  <textarea
    {...props}
    style={{
      width: "100%",
      boxSizing: "border-box",
      padding: "8px 12px",
      borderRadius: 8,
      border: "0.5px solid var(--color-border-secondary)",
      background: "var(--color-background-primary)",
      color: "var(--color-text-primary)",
      fontSize: 14,
      fontFamily: "var(--font-sans)",
      outline: "none",
      resize: "vertical",
      minHeight: 80,
      ...(props.style || {}),
    }}
  />
);

export const Btn = ({
  onClick,
  children,
  variant = "primary",
  style: s = {},
  disabled = false,
}) => {
  const styles = {
    primary: { background: "#6366f1", color: "#fff", border: "none" },
    secondary: {
      background: "transparent",
      color: "var(--color-text-primary)",
      border: "0.5px solid var(--color-border-secondary)",
    },
    danger: { background: "#ef4444", color: "#fff", border: "none" },
    ghost: {
      background: "transparent",
      color: "var(--color-text-secondary)",
      border: "none",
    },
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "8px 16px",
        borderRadius: 8,
        fontSize: 14,
        fontWeight: 500,
        cursor: disabled ? "default" : "pointer",
        fontFamily: "var(--font-sans)",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        opacity: disabled ? 0.5 : 1,
        transition: "opacity 0.15s",
        ...styles[variant],
        ...s,
      }}
    >
      {children}
    </button>
  );
};
