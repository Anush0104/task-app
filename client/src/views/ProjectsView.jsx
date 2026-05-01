import Icon from "../components/Icon";
import Avatar from "../components/Avatar";
import Badge from "../components/Badge";
import { Btn } from "../components/FormControls";

// ─── Projects view ──────────────────────────────────────────────────────────────────────
const ProjectsView = ({
  projects,
  tasks,
  users,
  currentUser,
  onNew,
  onEdit,
  onDelete,
}) => {
  const visible =
    currentUser.role === "Admin"
      ? projects
      : projects.filter((p) => p.members.includes(currentUser.id));

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.25rem",
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: 22,
            fontWeight: 700,
            color: "var(--color-text-primary)",
          }}
        >
          Projects
        </h2>
        {currentUser.role === "Admin" && (
          <Btn onClick={onNew}>
            <Icon name="plus" size={14} color="#fff" />
            New project
          </Btn>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))",
          gap: 16,
        }}
      >
        {visible.map((p) => {
          const pTasks = tasks.filter((t) => t.projectId === p.id);
          const done = pTasks.filter((t) => t.status === "Done").length;
          const inprog = pTasks.filter((t) => t.status === "In Progress").length;
          const blocked = pTasks.filter((t) => t.status === "Blocked").length;
          const pct = pTasks.length
            ? Math.round((done / pTasks.length) * 100)
            : 0;
          const owner = users.find((u) => u.id === p.ownerId);

          return (
            <div
              key={p.id}
              style={{
                background: "var(--color-background-primary)",
                border: "0.5px solid var(--color-border-tertiary)",
                borderRadius: 14,
                overflow: "hidden",
              }}
            >
              {/* Color accent bar */}
              <div style={{ height: 5, background: p.color }} />

              <div style={{ padding: "1.25rem" }}>
                {/* Title + actions */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <h3
                    style={{
                      margin: 0,
                      fontSize: 16,
                      fontWeight: 700,
                      color: "var(--color-text-primary)",
                    }}
                  >
                    {p.name}
                  </h3>
                  {currentUser.role === "Admin" && (
                    <div style={{ display: "flex", gap: 4 }}>
                      <button
                        onClick={() => onEdit(p)}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          padding: 4,
                          color: "var(--color-text-secondary)",
                        }}
                      >
                        <Icon name="edit" size={14} color="currentColor" />
                      </button>
                      <button
                        onClick={() => onDelete(p.id)}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          padding: 4,
                        }}
                      >
                        <Icon name="trash" size={14} color="#ef4444" />
                      </button>
                    </div>
                  )}
                </div>

                {p.description && (
                  <p
                    style={{
                      margin: "0 0 12px",
                      fontSize: 13,
                      color: "var(--color-text-secondary)",
                      lineHeight: 1.4,
                    }}
                  >
                    {p.description}
                  </p>
                )}

                {/* Status badges */}
                <div
                  style={{
                    display: "flex",
                    gap: 6,
                    marginBottom: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <Badge label={`${pTasks.length} tasks`} />
                  {inprog > 0 && (
                    <Badge
                      label={`${inprog} in progress`}
                      bg="#fffbeb"
                      color="#92400e"
                    />
                  )}
                  {blocked > 0 && (
                    <Badge
                      label={`${blocked} blocked`}
                      bg="#fef2f2"
                      color="#991b1b"
                    />
                  )}
                </div>

                {/* Progress bar */}
                <div style={{ marginBottom: 12 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 12,
                      color: "var(--color-text-secondary)",
                      marginBottom: 4,
                    }}
                  >
                    <span>Progress</span>
                    <span>{pct}%</span>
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
                      }}
                    />
                  </div>
                </div>

                {/* Members + owner */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div style={{ display: "flex" }}>
                    {p.members.slice(0, 5).map((mid, i) => (
                      <div
                        key={mid}
                        style={{
                          marginLeft: i > 0 ? -8 : 0,
                          border: "2px solid var(--color-background-primary)",
                          borderRadius: "50%",
                        }}
                      >
                        <Avatar user={users.find((u) => u.id === mid)} size={26} />
                      </div>
                    ))}
                    {p.members.length > 5 && (
                      <span
                        style={{
                          fontSize: 11,
                          color: "var(--color-text-secondary)",
                          marginLeft: 4,
                          alignSelf: "center",
                        }}
                      >
                        +{p.members.length - 5}
                      </span>
                    )}
                  </div>
                  {owner && (
                    <span
                      style={{ fontSize: 11, color: "var(--color-text-secondary)" }}
                    >
                      Owner: {owner.name.split(" ")[0]}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {visible.length === 0 && (
          <div
            style={{
              gridColumn: "1/-1",
              textAlign: "center",
              padding: "3rem",
              color: "var(--color-text-secondary)",
            }}
          >
            No projects yet.
          </div>
        )}
      </div>
    </div>
  );
};
export default ProjectsView;