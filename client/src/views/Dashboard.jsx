import { isOverdue, priorityColor } from "../utils";
import Icon from "../components/Icon";
import Avatar from "../components/Avatar";
import Badge from "../components/Badge";
import { Btn } from "../components/FormControls";

// ─── Dashboard view ───────────────────────────────────────────────────────────
const Dashboard = ({ tasks, projects, users, currentUser, onNewTask }) => {
  const myTasks = tasks.filter((t) => t.assigneeId === currentUser.id);
  const overdueTasks = tasks.filter(
    (t) => isOverdue(t.dueDate) && t.status !== "Done"
  );
  const byStatus = (s) => tasks.filter((t) => t.status === s).length;
  const myOverdue = myTasks.filter(
    (t) => isOverdue(t.dueDate) && t.status !== "Done"
  );

  const StatCard = ({ label, value, color, icon }) => (
    <div
      style={{
        background: "var(--color-background-secondary)",
        borderRadius: 12,
        padding: "1rem 1.25rem",
      }}
    >
      <div
        style={{
          fontSize: 13,
          color: "var(--color-text-secondary)",
          marginBottom: 8,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <Icon name={icon} size={14} color={color} />
        {label}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
    </div>
  );

  return (
    <div>
      {/* Greeting */}
      <div style={{ marginBottom: "1.5rem" }}>
        <h2
          style={{
            margin: "0 0 4px",
            fontSize: 22,
            fontWeight: 700,
            color: "var(--color-text-primary)",
          }}
        >
          Good to see you, {currentUser.name.split(" ")[0]} 👋
        </h2>
        <p style={{ margin: 0, fontSize: 14, color: "var(--color-text-secondary)" }}>
          Here's what's happening across your projects today.
        </p>
      </div>

      {/* Stat cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px,1fr))",
          gap: 12,
          marginBottom: "1.75rem",
        }}
      >
        <StatCard label="Total tasks" value={tasks.length} color="#6366f1" icon="tasks" />
        <StatCard label="In progress" value={byStatus("In Progress")} color="#f59e0b" icon="clock" />
        <StatCard label="Completed" value={byStatus("Done")} color="#10b981" icon="check" />
        <StatCard label="Overdue" value={overdueTasks.length} color="#ef4444" icon="alert" />
        <StatCard label="My tasks" value={myTasks.length} color="#3b82f6" icon="flag" />
      </div>

      {/* Overdue alert banner */}
      {myOverdue.length > 0 && (
        <div
          style={{
            background: "#fef2f2",
            border: "0.5px solid #fecaca",
            borderRadius: 12,
            padding: "12px 16px",
            marginBottom: "1.5rem",
            display: "flex",
            gap: 10,
            alignItems: "center",
          }}
        >
          <Icon name="alert" size={18} color="#ef4444" />
          <span style={{ fontSize: 14, color: "#991b1b" }}>
            You have <strong>{myOverdue.length}</strong> overdue task
            {myOverdue.length > 1 ? "s" : ""} —{" "}
            {myOverdue.map((t) => t.title).join(", ")}.
          </span>
        </div>
      )}

      {/* Two-column lower section */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1.5rem",
        }}
      >
        {/* My tasks */}
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: 16,
                fontWeight: 600,
                color: "var(--color-text-primary)",
              }}
            >
              My tasks
            </h3>
            <Btn onClick={onNewTask} style={{ padding: "5px 10px", fontSize: 12 }}>
              <Icon name="plus" size={13} color="#fff" /> New task
            </Btn>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {myTasks
              .filter((t) => t.status !== "Done")
              .slice(0, 5)
              .map((t) => {
                const p = projects.find((pr) => pr.id === t.projectId);
                return (
                  <div
                    key={t.id}
                    style={{
                      display: "flex",
                      gap: 10,
                      alignItems: "center",
                      padding: "10px 12px",
                      background: "var(--color-background-primary)",
                      border: "0.5px solid var(--color-border-tertiary)",
                      borderRadius: 10,
                      borderLeft: `3px solid ${priorityColor[t.priority]}`,
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          color: "var(--color-text-primary)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t.title}
                      </div>
                      {p && (
                        <div
                          style={{ fontSize: 12, color: p.color, marginTop: 2 }}
                        >
                          {p.name}
                        </div>
                      )}
                    </div>
                    {isOverdue(t.dueDate) && (
                      <Icon name="alert" size={14} color="#ef4444" />
                    )}
                    <Badge
                      label={t.status}
                      bg={t.status === "Blocked" ? "#fef2f2" : "#eef2ff"}
                      color={t.status === "Blocked" ? "#991b1b" : "#4338ca"}
                    />
                  </div>
                );
              })}
            {myTasks.filter((t) => t.status !== "Done").length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "2rem",
                  color: "var(--color-text-secondary)",
                  fontSize: 14,
                }}
              >
                All caught up!
              </div>
            )}
          </div>
        </div>

        {/* Projects overview */}
        <div>
          <h3
            style={{
              margin: "0 0 12px",
              fontSize: 16,
              fontWeight: 600,
              color: "var(--color-text-primary)",
            }}
          >
            Projects overview
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {projects
              .filter((p) => p.members.includes(currentUser.id))
              .map((p) => {
                const pTasks = tasks.filter((t) => t.projectId === p.id);
                const done = pTasks.filter((t) => t.status === "Done").length;
                const pct = pTasks.length
                  ? Math.round((done / pTasks.length) * 100)
                  : 0;
                return (
                  <div
                    key={p.id}
                    style={{
                      padding: "12px 16px",
                      background: "var(--color-background-primary)",
                      border: "0.5px solid var(--color-border-tertiary)",
                      borderRadius: 12,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 8,
                      }}
                    >
                      <div
                        style={{ display: "flex", gap: 8, alignItems: "center" }}
                      >
                        <div
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            background: p.color,
                          }}
                        />
                        <span
                          style={{
                            fontSize: 14,
                            fontWeight: 600,
                            color: "var(--color-text-primary)",
                          }}
                        >
                          {p.name}
                        </span>
                      </div>
                      <span
                        style={{
                          fontSize: 12,
                          color: "var(--color-text-secondary)",
                        }}
                      >
                        {done}/{pTasks.length} done
                      </span>
                    </div>
                    <div
                      style={{
                        height: 6,
                        background: "var(--color-background-secondary)",
                        borderRadius: 3,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${pct}%`,
                          background: p.color,
                          borderRadius: 3,
                          transition: "width 0.4s",
                        }}
                      />
                    </div>
                    <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                      {p.members.slice(0, 5).map((mid) => (
                        <Avatar
                          key={mid}
                          user={users.find((u) => u.id === mid)}
                          size={22}
                        />
                      ))}
                      {p.members.length > 5 && (
                        <span
                          style={{
                            fontSize: 11,
                            color: "var(--color-text-secondary)",
                            alignSelf: "center",
                          }}
                        >
                          +{p.members.length - 5}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
