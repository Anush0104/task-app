import { useState } from "react";
import { statusColor } from "../utils";
import Icon from "../components/Icon";
import { Input, Select, Btn } from "../components/FormControls";
import TaskCard from "../components/TaskCard";

// ─── Tasks view (list + kanban board) ────────────────────────────────────────
const TasksView = ({
  tasks,
  projects,
  users,
  currentUser,
  onNew,
  onEdit,
  onDelete,
  onStatusChange,
}) => {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterProject, setFilterProject] = useState("All");
  const [filterAssignee, setFilterAssignee] = useState("All");
  const [view, setView] = useState("list");

  const STATUSES = ["Todo", "In Progress", "Done", "Blocked"];

  const visibleProjects =
    currentUser.role === "Admin"
      ? projects
      : projects.filter((p) => p.members.includes(currentUser.id));

  const visibleTasks =
    currentUser.role === "Admin"
      ? tasks
      : tasks.filter((t) => {
          const p = projects.find((pr) => pr.id === t.projectId);
          return p && p.members.includes(currentUser.id);
        });

  const filtered = visibleTasks.filter((t) => {
    const q = search.toLowerCase();
    if (
      q &&
      !t.title.toLowerCase().includes(q) &&
      !t.description?.toLowerCase().includes(q)
    )
      return false;
    if (filterStatus !== "All" && t.status !== filterStatus) return false;
    if (filterProject !== "All" && t.projectId !== filterProject) return false;
    if (filterAssignee !== "All" && t.assigneeId !== filterAssignee) return false;
    return true;
  });

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.25rem",
          flexWrap: "wrap",
          gap: 8,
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
          Tasks
        </h2>
        <div style={{ display: "flex", gap: 8 }}>
          {["list", "board"].map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                border: "0.5px solid var(--color-border-secondary)",
                background: view === v ? "#6366f1" : "transparent",
                color: view === v ? "#fff" : "var(--color-text-secondary)",
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "var(--font-sans)",
                textTransform: "capitalize",
              }}
            >
              {v}
            </button>
          ))}
          <Btn onClick={onNew}>
            <Icon name="plus" size={14} color="#fff" />
            New task
          </Btn>
        </div>
      </div>

      {/* Filters */}
      <div
        style={{
          display: "flex",
          gap: 8,
          marginBottom: "1rem",
          flexWrap: "wrap",
        }}
      >
        <div style={{ position: "relative", flex: 1, minWidth: 180 }}>
          <span
            style={{
              position: "absolute",
              left: 10,
              top: "50%",
              transform: "translateY(-50%)",
            }}
          >
            <Icon name="search" size={14} color="var(--color-text-secondary)" />
          </span>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            style={{ paddingLeft: 32 }}
          />
        </div>
        <Select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{ width: "auto", minWidth: 120 }}
        >
          <option value="All">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
        <Select
          value={filterProject}
          onChange={(e) => setFilterProject(e.target.value)}
          style={{ width: "auto", minWidth: 140 }}
        >
          <option value="All">All projects</option>
          {visibleProjects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
        <Select
          value={filterAssignee}
          onChange={(e) => setFilterAssignee(e.target.value)}
          style={{ width: "auto", minWidth: 140 }}
        >
          <option value="All">All assignees</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </Select>
      </div>

      {/* List view */}
      {view === "list" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filtered.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: "3rem",
                color: "var(--color-text-secondary)",
                fontSize: 14,
              }}
            >
              No tasks match your filters.
            </div>
          )}
          {filtered.map((t) => (
            <TaskCard
              key={t.id}
              task={t}
              users={users}
              projects={projects}
              currentUser={currentUser}
              onEdit={onEdit}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
            />
          ))}
        </div>
      )}

      {/* Board view */}
      {view === "board" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4,1fr)",
            gap: 12,
            overflowX: "auto",
          }}
        >
          {STATUSES.map((status) => {
            const col = filtered.filter((t) => t.status === status);
            return (
              <div key={status}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 10,
                    padding: "8px 12px",
                    background: "var(--color-background-secondary)",
                    borderRadius: 10,
                  }}
                >
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: statusColor[status],
                    }}
                  />
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--color-text-primary)",
                    }}
                  >
                    {status}
                  </span>
                  <span
                    style={{
                      fontSize: 12,
                      color: "var(--color-text-secondary)",
                      marginLeft: "auto",
                    }}
                  >
                    {col.length}
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {col.map((t) => (
                    <TaskCard
                      key={t.id}
                      task={t}
                      users={users}
                      projects={projects}
                      currentUser={currentUser}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onStatusChange={onStatusChange}
                    />
                  ))}
                  {col.length === 0 && (
                    <div
                      style={{
                        padding: "1.5rem",
                        textAlign: "center",
                        color: "var(--color-text-secondary)",
                        fontSize: 13,
                        border: "1px dashed var(--color-border-tertiary)",
                        borderRadius: 10,
                      }}
                    >
                      Empty
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TasksView;
