const router = require("express").Router();
const db     = require("../db");
const { requireAuth } = require("../middleware/auth");

// ── helpers ───────────────────────────────────────────────────────────────────
function formatTask(t) {
  if (!t) return null;
  return { ...t, tags: JSON.parse(t.tags || "[]") };
}

function isMember(projectId, userId) {
  return !!db.prepare("SELECT 1 FROM project_members WHERE project_id=? AND user_id=?").get(projectId, userId);
}

function canEditTask(task, user) {
  return user.role === "Admin" || task.creator_id === user.id || task.assignee_id === user.id;
}

// ── GET /api/tasks  (optionally ?projectId=) ──────────────────────────────────
router.get("/", requireAuth, (req, res) => {
  const { projectId, status, priority, assigneeId } = req.query;

  let query = `
    SELECT t.* FROM tasks t
    JOIN projects p ON p.id = t.project_id
  `;
  const where = [];
  const params = [];

  // Scope to visible projects for members
  if (req.user.role !== "Admin") {
    where.push("t.project_id IN (SELECT project_id FROM project_members WHERE user_id=?)");
    params.push(req.user.id);
  }

  if (projectId) { where.push("t.project_id=?"); params.push(projectId); }
  if (status)    { where.push("t.status=?");     params.push(status); }
  if (priority)  { where.push("t.priority=?");   params.push(priority); }
  if (assigneeId){ where.push("t.assignee_id=?");params.push(assigneeId); }

  if (where.length) query += " WHERE " + where.join(" AND ");
  query += " ORDER BY t.created_at DESC";

  const tasks = db.prepare(query).all(...params).map(formatTask);
  res.json(tasks);
});

// ── GET /api/tasks/:id ────────────────────────────────────────────────────────
router.get("/:id", requireAuth, (req, res) => {
  const task = db.prepare("SELECT * FROM tasks WHERE id=?").get(req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });

  const allowed = req.user.role === "Admin" || isMember(task.project_id, req.user.id);
  if (!allowed) return res.status(403).json({ error: "Access denied" });

  res.json(formatTask(task));
});

// ── POST /api/tasks ───────────────────────────────────────────────────────────
router.post("/", requireAuth, (req, res) => {
  const {
    title, description = "", status = "Todo", priority = "Medium",
    due_date = null, tags = [], project_id, assignee_id = null
  } = req.body;

  if (!title?.trim())   return res.status(400).json({ error: "title is required" });
  if (!project_id)      return res.status(400).json({ error: "project_id is required" });

  // Validate project exists and user has access
  const project = db.prepare("SELECT id FROM projects WHERE id=?").get(project_id);
  if (!project) return res.status(404).json({ error: "Project not found" });

  if (req.user.role !== "Admin" && !isMember(project_id, req.user.id))
    return res.status(403).json({ error: "You are not a member of this project" });

  const VALID_STATUS   = ["Todo","In Progress","Done","Blocked"];
  const VALID_PRIORITY = ["Low","Medium","High","Critical"];
  if (!VALID_STATUS.includes(status))     return res.status(400).json({ error: "Invalid status" });
  if (!VALID_PRIORITY.includes(priority)) return res.status(400).json({ error: "Invalid priority" });

  const result = db.prepare(`
    INSERT INTO tasks (title,description,status,priority,due_date,tags,project_id,assignee_id,creator_id,updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,datetime('now'))
  `).run(title.trim(), description, status, priority, due_date, JSON.stringify(tags), project_id, assignee_id, req.user.id);

  res.status(201).json(formatTask(db.prepare("SELECT * FROM tasks WHERE id=?").get(result.lastInsertRowid)));
});

// ── PUT /api/tasks/:id ────────────────────────────────────────────────────────
router.put("/:id", requireAuth, (req, res) => {
  const task = db.prepare("SELECT * FROM tasks WHERE id=?").get(req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });

  if (!canEditTask(task, req.user))
    return res.status(403).json({ error: "You don't have permission to edit this task" });

  const {
    title, description, status, priority,
    due_date, tags, assignee_id
  } = req.body;

  const VALID_STATUS   = ["Todo","In Progress","Done","Blocked"];
  const VALID_PRIORITY = ["Low","Medium","High","Critical"];
  if (status   && !VALID_STATUS.includes(status))     return res.status(400).json({ error: "Invalid status" });
  if (priority && !VALID_PRIORITY.includes(priority)) return res.status(400).json({ error: "Invalid priority" });

  db.prepare(`
    UPDATE tasks SET
      title       = COALESCE(?, title),
      description = COALESCE(?, description),
      status      = COALESCE(?, status),
      priority    = COALESCE(?, priority),
      due_date    = ?,
      tags        = COALESCE(?, tags),
      assignee_id = ?,
      updated_at  = datetime('now')
    WHERE id=?
  `).run(
    title?.trim() ?? null,
    description   ?? null,
    status        ?? null,
    priority      ?? null,
    due_date      !== undefined ? due_date : task.due_date,
    tags          !== undefined ? JSON.stringify(tags) : null,
    assignee_id   !== undefined ? assignee_id : task.assignee_id,
    task.id
  );

  res.json(formatTask(db.prepare("SELECT * FROM tasks WHERE id=?").get(task.id)));
});

// ── DELETE /api/tasks/:id  (Admin or creator) ─────────────────────────────────
router.delete("/:id", requireAuth, (req, res) => {
  const task = db.prepare("SELECT * FROM tasks WHERE id=?").get(req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });

  if (req.user.role !== "Admin" && task.creator_id !== req.user.id)
    return res.status(403).json({ error: "Only Admin or creator can delete tasks" });

  db.prepare("DELETE FROM tasks WHERE id=?").run(task.id);
  res.json({ message: "Task deleted" });
});

module.exports = router;
