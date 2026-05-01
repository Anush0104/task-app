import { isOverdue, fmtDate, priorityColor } from "../utils";
import Icon from "./Icon";
import Avatar from "./Avatar";
import Badge from "./Badge";

// ─── Task card ────────────────────────────────────────────────────────────────
const TaskCard = ({
  task,
  users,
  projects,
  currentUser,
  onEdit,
  onDelete,
  onStatusChange,
}) => {
  const assignee = users.find((u) => u.id === task.assigneeId);
  const project = projects.find((p) => p.id === task.projectId);
  const overdue = isOverdue(task.dueDate) && task.status !== "Done";
  const canEdit =
    currentUser.role === "Admin" ||
    task.creatorId === currentUser.id ||
    task.assigneeId === currentUser.id;

  const statusBg = {
    Todo: "#eef2ff",
    "In Progress": "#fffbeb",
    Done: "#ecfdf5",
    Blocked: "#fef2f2",
  };
  const statusText = {
    Todo: "#4338ca",
    "In Progress": "#92400e",
    Done: "#065f46",
    Blocked: "#991b1b",
  };

  return (
    <div
      style={{
        background: "var(--color-background-primary)",
        border: "0.5px solid var(--color-border-tertiary)",
        borderRadius: 12,
        padding: "14px 16px",
        borderLeft: `3px solid ${priorityColor[task.priority]}`,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 8,
        }}
      >
        {/* Task info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              gap: 6,
              alignItems: "center",
              flexWrap: "wrap",
              marginBottom: 6,
            }}
          >
            <span
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: "var(--color-text-primary)",
                textDecoration: task.status === "Done" ? "line-through" : "none",
              }}
            >
              {task.title}
            </span>
          </div>

          {task.description && (
            <p
              style={{
                margin: "0 0 8px",
                fontSize: 13,
                color: "var(--color-text-secondary)",
                lineHeight: 1.4,
              }}
            >
              {task.description}
            </p>
          )}

          <div
            style={{
              display: "flex",
              gap: 6,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <Badge
              label={task.status}
              bg={statusBg[task.status]}
              color={statusText[task.status]}
            />
            <Badge
              label={task.priority}
              bg={priorityColor[task.priority] + "20"}
              color={priorityColor[task.priority]}
            />
            {project && (
              <Badge
                label={project.name}
                bg={project.color + "20"}
                color={project.color}
              />
            )}
            {task.dueDate && (
              <span
                style={{
                  display: "flex",
                  gap: 4,
                  alignItems: "center",
                  fontSize: 12,
                  color: overdue ? "#ef4444" : "var(--color-text-secondary)",
                }}
              >
                <Icon
                  name="clock"
                  size={12}
                  color={overdue ? "#ef4444" : "currentColor"}
                />
                {overdue ? "Overdue · " : ""}
                {fmtDate(task.dueDate)}
              </span>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
          {task.status !== "Done" && canEdit && (
            <button
              onClick={() => onStatusChange(task.id, "Done")}
              title="Mark done"
              style={{
                background: "#ecfdf5",
                border: "none",
                borderRadius: 6,
                padding: 5,
                cursor: "pointer",
                display: "flex",
              }}
            >
              <Icon name="check" size={14} color="#10b981" />
            </button>
          )}
          {canEdit && (
            <button
              onClick={() => onEdit(task)}
              style={{
                background: "var(--color-background-secondary)",
                border: "none",
                borderRadius: 6,
                padding: 5,
                cursor: "pointer",
                display: "flex",
              }}
            >
              <Icon name="edit" size={14} color="var(--color-text-secondary)" />
            </button>
          )}
          {currentUser.role === "Admin" && (
            <button
              onClick={() => onDelete(task.id)}
              style={{
                background: "#fef2f2",
                border: "none",
                borderRadius: 6,
                padding: 5,
                cursor: "pointer",
                display: "flex",
              }}
            >
              <Icon name="trash" size={14} color="#ef4444" />
            </button>
          )}
        </div>
      </div>

      {/* Assignee */}
      {assignee && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            marginTop: 10,
            paddingTop: 10,
            borderTop: "0.5px solid var(--color-border-tertiary)",
          }}
        >
          <Avatar user={assignee} size={22} />
          <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>
            {assignee.name}
          </span>
        </div>
      )}
    </div>
  );
};

export default TaskCard;
