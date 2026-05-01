// ─── Avatar component ─────────────────────────────────────────────────────────
const Avatar = ({ user, size = 32 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      background: user?.color || "#6366f1",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: size * 0.35,
      fontWeight: 600,
      color: "#fff",
      flexShrink: 0,
      fontFamily: "var(--font-sans)",
    }}
  >
    {user?.avatar || "?"}
  </div>
);

export default Avatar;
