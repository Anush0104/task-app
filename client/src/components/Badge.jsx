// ─── Badge component ──────────────────────────────────────────────────────────
const Badge = ({ label, color, bg }) => (
  <span
    style={{
      padding: "2px 8px",
      borderRadius: 20,
      fontSize: 11,
      fontWeight: 600,
      background: bg || "#f3f4f6",
      color: color || "#374151",
      fontFamily: "var(--font-sans)",
      letterSpacing: "0.03em",
      display: "inline-flex",
      alignItems: "center",
    }}
  >
    {label}
  </span>
);

export default Badge;
