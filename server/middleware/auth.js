const jwt = require("jsonwebtoken");
const db  = require("../db");

const JWT_SECRET = process.env.JWT_SECRET || "taskflow-dev-secret-change-in-prod";

// ── Verify JWT and attach user to req ─────────────────────────────────────────
function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token  = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = db.prepare("SELECT id,name,email,role,avatar,color FROM users WHERE id=?").get(payload.id);
    if (!user) return res.status(401).json({ error: "User not found" });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

// ── Admin-only guard ──────────────────────────────────────────────────────────
function requireAdmin(req, res, next) {
  if (req.user?.role !== "Admin")
    return res.status(403).json({ error: "Admin access required" });
  next();
}

module.exports = { requireAuth, requireAdmin, JWT_SECRET };
