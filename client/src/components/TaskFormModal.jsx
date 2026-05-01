import { useState, useEffect } from "react";
import { uid, now } from "../utils";
import Modal from "./Modal";
import { Field, Input, Select, Textarea, Btn } from "./FormControls";

// ─── Task create / edit modal ─────────────────────────────────────────────────
const TaskFormModal = ({
  open,
  onClose,
  task,
  projects,
  users,
  currentUser,
  onSave,
}) => {
  const blank = {
    title: "",
    description: "",
    projectId: projects[0]?.id || "",
    assigneeId: currentUser.id,
    status: "Todo",
    priority: "Medium",
    dueDate: "",
    tags: "",
  };

  const [form, setForm] = useState(blank);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    setForm(
      task
        ? {
            ...task,
            tags: (task.tags || []).join(", "),
            dueDate: task.dueDate || "",
          }
        : { ...blank, projectId: projects[0]?.id || "" }
    );
  }, [task, open]);

  const selectedProject = projects.find((p) => p.id === form.projectId);
  const availableUsers = selectedProject
    ? users.filter((u) => selectedProject.members.includes(u.id))
    : users;

  const projectChoices =
    currentUser.role === "Admin"
      ? projects
      : projects.filter((p) => p.members.includes(currentUser.id));

  const handleSave = () => {
    if (!form.title.trim()) return;
    onSave({
      ...form,
      title: form.title.trim(),
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      dueDate: form.dueDate || null,
      id: task?.id || uid(),
      creatorId: task?.creatorId || currentUser.id,
      createdAt: task?.createdAt || now(),
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={task ? "Edit task" : "New task"}>
      <Field label="Title *">
        <Input
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
          placeholder="What needs to be done?"
        />
      </Field>

      <Field label="Description">
        <Textarea
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Add details..."
        />
      </Field>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 1rem" }}>
        <Field label="Project">
          <Select
            value={form.projectId}
            onChange={(e) => set("projectId", e.target.value)}
          >
            {projectChoices.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Assignee">
          <Select
            value={form.assigneeId}
            onChange={(e) => set("assigneeId", e.target.value)}
          >
            {availableUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Status">
          <Select
            value={form.status}
            onChange={(e) => set("status", e.target.value)}
          >
            {["Todo", "In Progress", "Done", "Blocked"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        </Field>
        <Field label="Priority">
          <Select
            value={form.priority}
            onChange={(e) => set("priority", e.target.value)}
          >
            {["Low", "Medium", "High", "Critical"].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </Select>
        </Field>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 1rem" }}>
        <Field label="Due date">
          <Input
            type="date"
            value={form.dueDate}
            onChange={(e) => set("dueDate", e.target.value)}
          />
        </Field>
        <Field label="Tags (comma-separated)">
          <Input
            value={form.tags}
            onChange={(e) => set("tags", e.target.value)}
            placeholder="design, frontend"
          />
        </Field>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 8,
          marginTop: "0.5rem",
        }}
      >
        <Btn variant="secondary" onClick={onClose}>
          Cancel
        </Btn>
        <Btn onClick={handleSave} disabled={!form.title.trim()}>
          {task ? "Save changes" : "Create task"}
        </Btn>
      </div>
    </Modal>
  );
};

export default TaskFormModal;
