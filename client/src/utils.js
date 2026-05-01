// ─── Utility helpers ─────────────────────────────────────────────────────────
export const uid = () => Math.random().toString(36).slice(2, 10);
export const now = () => new Date().toISOString();
export const fmtDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";
export const isOverdue = (due) =>
  due &&
  new Date(due) < new Date() &&
  new Date(due).toDateString() !== new Date().toDateString();

// ─── Color maps ───────────────────────────────────────────────────────────────
export const statusColor = {
  Todo: "#6366f1",
  "In Progress": "#f59e0b",
  Done: "#10b981",
  Blocked: "#ef4444",
};

export const priorityColor = {
  Low: "#6b7280",
  Medium: "#3b82f6",
  High: "#f59e0b",
  Critical: "#ef4444",
};
