import { useState, useEffect } from "react";
import { uid, now } from "../utils";
import Modal from "./Modal";
import Avatar from "./Avatar";
import Badge from "./Badge";
import { Field, Input, Textarea, Btn } from "./FormControls";

const COLORS = [
  "#6366f1",
  "#ec4899",
  "#14b8a6",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#ef4444",
  "#8b5cf6",
];

// ─── Project create / edit modal ──────────────────────────────────────────────
const ProjectFormModal = ({
  open,
  onClose,
  project,
  users,
  currentUser,
  onSave,
}) => {
  const blank = {
    name: "",
    description: "",
    color: "#6366f1",
    members: [currentUser.id],
  };

  const [form, setForm] = useState(blank);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    setForm(
      project ? { ...project } : { ...blank, members: [currentUser.id] }
    );
  }, [project, open]);

  const toggleMember = (id) => {
    set(
      "members",
      form.members.includes(id)
        ? form.members.filter((m) => m !== id)
        : [...form.members, id]
    );
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    onSave({
      ...form,
      name: form.name.trim(),
      id: project?.id || uid(),
      ownerId: project?.ownerId || currentUser.id,
      createdAt: project?.createdAt || now(),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={project ? "Edit project" : "New project"}
    >
      <Field label="Project name *">
        <Input
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="e.g. Website Redesign"
        />
      </Field>

      <Field label="Description">
        <Textarea
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="What is this project about?"
        />
      </Field>

      <Field label="Color">
        <div style={{ display: "flex", gap: 8 }}>
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => set("color", c)}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: c,
                border:
                  form.color === c
                    ? "2.5px solid var(--color-text-primary)"
                    : "2px solid transparent",
                cursor: "pointer",
              }}
            />
          ))}
        </div>
      </Field>

      <Field label="Team members">
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            maxHeight: 160,
            overflowY: "auto",
          }}
        >
          {users.map((u) => (
            <label
              key={u.id}
              style={{
                display: "flex",
                gap: 10,
                alignItems: "center",
                cursor: "pointer",
                fontSize: 14,
              }}
            >
              <input
                type="checkbox"
                checked={form.members.includes(u.id)}
                onChange={() => toggleMember(u.id)}
                disabled={u.id === currentUser.id}
              />
              <Avatar user={u} size={24} />
              <span style={{ color: "var(--color-text-primary)" }}>{u.name}</span>
              <Badge label={u.role} />
            </label>
          ))}
        </div>
      </Field>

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
        <Btn onClick={handleSave} disabled={!form.name.trim()}>
          {project ? "Save changes" : "Create project"}
        </Btn>
      </div>
    </Modal>
  );
};

export default ProjectFormModal;
