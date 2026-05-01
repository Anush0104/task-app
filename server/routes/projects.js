const router = require("express").Router();
const db     = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

// ── helpers ───────────────────────────────────────────────────────────────────
function getProject(id) {
  const project = db.prepare("SELECT * FROM projects WHERE id=?").get(id);
  if (!project) return null;
  project.members = db.prepare(
    "SELECT u.id,u.name,u.email,u.role,u.avatar,u.color FROM users u JOIN project_members pm ON pm.user_id=u.id WHERE pm.project_id=?"
  ).all(id);
  return project;
}

function isMember(projectId, userId) {
  return !!db.prepare("SELECT 1 FROM project_members WHERE project_id=? AND user_id=?").get(projectId, userId);
}

// ── GET /api/projects ─────────────────────────────────────────────────────────
router.get("/", requireAuth, (req, res) => {
  let rows;
  if (req.user.role === "Admin") {
    rows = db.prepare("SELECT * FROM projects ORDER BY created_at DESC").all();
  } else {
    rows = db.prepare(`
      SELECT p.* FROM projects p
      JOIN project_members pm ON pm.project_id=p.id
      WHERE pm.user_id=?
      ORDER BY p.created_at DESC
    `).all(req.user.id);
  }
  const projects = rows.map(p => {
    p.members = db.prepare(
      "SELECT u.id,u.name,u.email,u.role,u.avatar,u.color FROM users u JOIN project_members pm ON pm.user_id=u.id WHERE pm.project_id=?"
    ).all(p.id);
    return p;
  });
  res.json(projects);
});

// ── GET /api/projects/:id ─────────────────────────────────────────────────────
router.get("/:id", requireAuth, (req, res) => {
  const project = getProject(req.params.id);
  if (!project) return res.status(404).json({ error: "Project not found" });

  const allowed = req.user.role === "Admin" || isMember(project.id, req.user.id);
  if (!allowed) return res.status(403).json({ error: "Access denied" });

  res.json(project);
});

// ── POST /api/projects  (Admin only) ─────────────────────────────────────────
router.post("/", requireAuth, requireAdmin, (req, res) => {
  const { name, description = "", color = "#6366f1", memberIds = [] } = req.body;

  if (!name?.trim()) return res.status(400).json({ error: "name is required" });

  const result = db.prepare(
    "INSERT INTO projects (name,description,color,owner_id) VALUES (?,?,?,?)"
  ).run(name.trim(), description, color, req.user.id);

  const projectId = result.lastInsertRowid;

  // Always add owner; add extra members
  const addMember = db.prepare("INSERT OR IGNORE INTO project_members VALUES (?,?)");
  addMember.run(projectId, req.user.id);
  memberIds.forEach(uid => addMember.run(projectId, uid));

  res.status(201).json(getProject(projectId));
});

// ── PUT /api/projects/:id  (Admin only) ───────────────────────────────────────
router.put("/:id", requireAuth, requireAdmin, (req, res) => {
  const project = db.prepare("SELECT * FROM projects WHERE id=?").get(req.params.id);
  if (!project) return res.status(404).json({ error: "Project not found" });

  const { name, description, color, memberIds } = req.body;

  if (name !== undefined && !name?.trim())
    return res.status(400).json({ error: "name cannot be empty" });

  db.prepare("UPDATE projects SET name=COALESCE(?,name), description=COALESCE(?,description), color=COALESCE(?,color) WHERE id=?")
    .run(name?.trim() ?? null, description ?? null, color ?? null, project.id);

  if (Array.isArray(memberIds)) {
    db.prepare("DELETE FROM project_members WHERE project_id=?").run(project.id);
    const addMember = db.prepare("INSERT OR IGNORE INTO project_members VALUES (?,?)");
    addMember.run(project.id, project.owner_id); // keep owner
    memberIds.forEach(uid => addMember.run(project.id, uid));
  }

  res.json(getProject(project.id));
});

// ── DELETE /api/projects/:id  (Admin only) ────────────────────────────────────
router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  const project = db.prepare("SELECT id FROM projects WHERE id=?").get(req.params.id);
  if (!project) return res.status(404).json({ error: "Project not found" });

  db.prepare("DELETE FROM projects WHERE id=?").run(req.params.id);
  res.json({ message: "Project deleted" });
});

module.exports = router;
