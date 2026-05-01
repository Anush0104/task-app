import { isOverdue } from "../utils";
import Icon from "./Icon";
import Avatar from "./Avatar";

// ─── Sidebar navigation ───────────────────────────────────────────────────────
const Sidebar = ({ active, setActive, currentUser, onLogout, projects, tasks }) => {
  const nav = [
    { id: "dashboard", label: "Dashboard", icon: "dashboard" },
    {
      id: "tasks",
      label: "Tasks",
      icon: "tasks",
      badge: tasks.filter(
        (t) =>
          t.assigneeId === currentUser.id &&
          isOverdue(t.dueDate) &&
          t.status !== "Done"
      ).length,
    },
    { id: "projects", label: "Projects", icon: "projects" },
    { id: "users", label: "Team", icon: "users", adminOnly: true },
  ].filter((n) => !n.adminOnly || currentUser.role === "Admin");

  return (
    <aside
      style={{
        width: 220,
        flexShrink: 0,
        background: "var(--color-background-primary)",
        borderRight: "0.5px solid var(--color-border-tertiary)",
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        position: "sticky",
        top: 0,
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: "1.25rem 1rem",
          borderBottom: "0.5px solid var(--color-border-tertiary)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              background: "#6366f1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="tasks" size={16} color="#fff" />
          </div>
          <span
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: "var(--color-text-primary)",
              fontFamily: "var(--font-sans)",
            }}
          >
            TaskFlow
          </span>
        </div>
      </div>

      {/* Nav links */}
      <nav
        style={{
          flex: 1,
          padding: "0.75rem 0.5rem",
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        {nav.map((n) => (
          <button
            key={n.id}
            onClick={() => setActive(n.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "9px 12px",
              borderRadius: 9,
              border: "none",
              cursor: "pointer",
              width: "100%",
              textAlign: "left",
              background: active === n.id ? "#eef2ff" : "transparent",
              color:
                active === n.id ? "#4338ca" : "var(--color-text-secondary)",
              fontWeight: active === n.id ? 600 : 400,
              fontSize: 14,
              fontFamily: "var(--font-sans)",
              transition: "background 0.15s",
            }}
          >
            <Icon
              name={n.icon}
              size={16}
              color={active === n.id ? "#4338ca" : "currentColor"}
            />
            {n.label}
            {n.badge > 0 && (
              <span
                style={{
                  marginLeft: "auto",
                  background: "#ef4444",
                  color: "#fff",
                  borderRadius: 10,
                  fontSize: 10,
                  padding: "2px 6px",
                  fontWeight: 700,
                }}
              >
                {n.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* User profile footer */}
      <div
        style={{
          padding: "0.75rem",
          borderTop: "0.5px solid var(--color-border-tertiary)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 10px",
            borderRadius: 9,
            background: "var(--color-background-secondary)",
          }}
        >
          <Avatar user={currentUser} size={28} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--color-text-primary)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {currentUser.name}
            </div>
            <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>
              {currentUser.role}
            </div>
          </div>
          <button
            onClick={onLogout}
            title="Sign out"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 2,
              color: "var(--color-text-secondary)",
            }}
          >
            <Icon name="logout" size={16} color="currentColor" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
