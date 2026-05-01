import Icon from "../components/Icon";
import Avatar from "../components/Avatar";
import Badge from "../components/Badge";
import { Select } from "../components/FormControls";

// ─── Users / Team view (Admin only) ──────────────────────────────────────────
const UsersView = ({ users, tasks, currentUser, onRoleChange }) => {
  if (currentUser.role !== "Admin") {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "4rem",
          color: "var(--color-text-secondary)",
        }}
      >
        <Icon name="users" size={40} color="var(--color-text-secondary)" />
        <p style={{ marginTop: 12 }}>
          You need Admin access to view this page.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2
        style={{
          margin: "0 0 1.25rem",
          fontSize: 22,
          fontWeight: 700,
          color: "var(--color-text-primary)",
        }}
      >
        Team members
      </h2>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {users.map((u) => {
          const assigned = tasks.filter((t) => t.assigneeId === u.id).length;
          const done = tasks.filter(
            (t) => t.assigneeId === u.id && t.status === "Done"
          ).length;

          return (
            <div
              key={u.id}
              style={{
                display: "flex",
                gap: 14,
                alignItems: "center",
                padding: "14px 18px",
                background: "var(--color-background-primary)",
                border: "0.5px solid var(--color-border-tertiary)",
                borderRadius: 12,
              }}
            >
              <Avatar user={u} size={42} />

              <div style={{ flex: 1 }}>
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    alignItems: "center",
                    marginBottom: 4,
                  }}
                >
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: "var(--color-text-primary)",
                    }}
                  >
                    {u.name}
                  </span>
                  <Badge
                    label={u.role}
                    bg={u.role === "Admin" ? "#eef2ff" : "#f0fdf4"}
                    color={u.role === "Admin" ? "#4338ca" : "#166534"}
                  />
                </div>
                <span
                  style={{ fontSize: 13, color: "var(--color-text-secondary)" }}
                >
                  {u.email}
                </span>
              </div>

              <div style={{ textAlign: "right" }}>
                <div
                  style={{ fontSize: 13, color: "var(--color-text-secondary)" }}
                >
                  {assigned} tasks · {done} done
                </div>
                {u.id !== currentUser.id && (
                  <Select
                    value={u.role}
                    onChange={(e) => onRoleChange(u.id, e.target.value)}
                    style={{
                      width: "auto",
                      fontSize: 12,
                      padding: "4px 8px",
                      marginTop: 4,
                    }}
                  >
                    <option>Member</option>
                    <option>Admin</option>
                  </Select>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UsersView;
