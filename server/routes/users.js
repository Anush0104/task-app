const router = require("express").Router();
const db     = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

// ── GET /api/users  (Admin sees all; members see only teammates) ──────────────
router.get("/", requireAuth, (req, res) => {
  if (req.user.role === "Admin") {
    const users = db.prepare(
      "SELECT id,name,email,role,avatar,color,created_at FROM users ORDER BY name"
    ).all();
    return res.json(users);
  }
  // Member: return users who share at least one project
  const users = db.prepare(`
    SELECT DISTINCT u.id,u.name,u.email,u.role,u.avatar,u.color,u.created_at
    FROM users u
    JOIN project_members pm ON pm.user_id = u.id
    WHERE pm.project_id IN (
      SELECT project_id FROM project_members WHERE user_id = ?
    )
    ORDER BY u.name
  `).all(req.user.id);
  res.json(users);
});

// ── PATCH /api/users/:id/role  (Admin only) ───────────────────────────────────
router.patch("/:id/role", requireAuth, requireAdmin, (req, res) => {
  const { role } = req.body;
  if (!["Admin","Member"].includes(role))
    return res.status(400).json({ error: "role must be Admin or Member" });

  const user = db.prepare("SELECT id FROM users WHERE id=?").get(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  db.prepare("UPDATE users SET role=? WHERE id=?").run(role, req.params.id);
  res.json(db.prepare("SELECT id,name,email,role,avatar,color FROM users WHERE id=?").get(req.params.id));
});

module.exports = router;
