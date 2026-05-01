const router  = require("express").Router();
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const db      = require("../db");
const { requireAuth, JWT_SECRET } = require("../middleware/auth");

// ── POST /api/auth/signup ─────────────────────────────────────────────────────
router.post("/signup", (req, res) => {
  const { name, email, password, role = "Member" } = req.body;

  if (!name?.trim() || !email?.trim() || !password?.trim())
    return res.status(400).json({ error: "name, email and password are required" });

  if (!["Admin","Member"].includes(role))
    return res.status(400).json({ error: "role must be Admin or Member" });

  if (password.length < 6)
    return res.status(400).json({ error: "password must be at least 6 characters" });

  const existing = db.prepare("SELECT id FROM users WHERE email=?").get(email.trim().toLowerCase());
  if (existing) return res.status(409).json({ error: "Email already in use" });

  const initials = name.trim().split(" ").map(w => w[0]).join("").toUpperCase().slice(0,2);
  const colors   = ["#6366f1","#ec4899","#14b8a6","#f59e0b","#10b981","#3b82f6","#8b5cf6"];
  const count    = db.prepare("SELECT COUNT(*) as c FROM users").get().c;
  const color    = colors[count % colors.length];
  const hash     = bcrypt.hashSync(password, 10);

  const result = db.prepare(
    "INSERT INTO users (name,email,password,role,avatar,color) VALUES (?,?,?,?,?,?)"
  ).run(name.trim(), email.trim().toLowerCase(), hash, role, initials, color);

  const user  = db.prepare("SELECT id,name,email,role,avatar,color FROM users WHERE id=?").get(result.lastInsertRowid);
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "7d" });

  res.status(201).json({ token, user });
});

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password?.trim())
    return res.status(400).json({ error: "email and password are required" });

  const user = db.prepare("SELECT * FROM users WHERE email=?").get(email.trim().toLowerCase());
  if (!user) return res.status(401).json({ error: "Invalid email or password" });

  const valid = bcrypt.compareSync(password, user.password);
  if (!valid) return res.status(401).json({ error: "Invalid email or password" });

  const { password: _, ...safeUser } = user;
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "7d" });

  res.json({ token, user: safeUser });
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
router.get("/me", requireAuth, (req, res) => {
  res.json(req.user);
});

module.exports = router;
