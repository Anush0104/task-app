const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const path = require("path");

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "taskflow.db");
const db = new Database(DB_PATH);

// ── Enable WAL mode for better concurrency ────────────────────────────────────
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// ── Schema ────────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    email       TEXT    NOT NULL UNIQUE,
    password    TEXT    NOT NULL,
    role        TEXT    NOT NULL DEFAULT 'Member' CHECK(role IN ('Admin','Member')),
    avatar      TEXT,
    color       TEXT    DEFAULT '#6366f1',
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS projects (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    description TEXT,
    color       TEXT    DEFAULT '#6366f1',
    owner_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS project_members (
    project_id  INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id     INTEGER NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
    PRIMARY KEY (project_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT    NOT NULL,
    description TEXT,
    status      TEXT    NOT NULL DEFAULT 'Todo'
                        CHECK(status IN ('Todo','In Progress','Done','Blocked')),
    priority    TEXT    NOT NULL DEFAULT 'Medium'
                        CHECK(priority IN ('Low','Medium','High','Critical')),
    due_date    TEXT,
    tags        TEXT    DEFAULT '[]',
    project_id  INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    assignee_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    creator_id  INTEGER NOT NULL REFERENCES users(id),
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`);

// ── Seed demo data (only if users table is empty) ─────────────────────────────
const userCount = db.prepare("SELECT COUNT(*) as c FROM users").get().c;

if (userCount === 0) {
  const hash = (p) => bcrypt.hashSync(p, 10);

  const insertUser = db.prepare(
    "INSERT INTO users (name,email,password,role,avatar,color) VALUES (?,?,?,?,?,?)"
  );
  const u1 = insertUser.run("Alex Chen",    "alex@taskflow.io",  hash("admin123"),  "Admin",  "AC", "#6366f1").lastInsertRowid;
  const u2 = insertUser.run("Priya Sharma", "priya@taskflow.io", hash("member123"), "Member", "PS", "#ec4899").lastInsertRowid;
  const u3 = insertUser.run("Marcus Lee",   "marcus@taskflow.io",hash("member123"), "Member", "ML", "#14b8a6").lastInsertRowid;

  const insertProject = db.prepare(
    "INSERT INTO projects (name,description,color,owner_id) VALUES (?,?,?,?)"
  );
  const p1 = insertProject.run("Website Redesign", "Full overhaul of the marketing site", "#6366f1", u1).lastInsertRowid;
  const p2 = insertProject.run("Mobile App v2",    "iOS & Android feature release",        "#ec4899", u1).lastInsertRowid;

  const addMember = db.prepare("INSERT INTO project_members VALUES (?,?)");
  [u1,u2,u3].forEach(u => addMember.run(p1, u));
  [u1,u3].forEach(u => addMember.run(p2, u));

  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 2);
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  const tStr = tomorrow.toISOString().slice(0,10);
  const yStr = yesterday.toISOString().slice(0,10);

  const insertTask = db.prepare(`
    INSERT INTO tasks (title,description,status,priority,due_date,tags,project_id,assignee_id,creator_id)
    VALUES (?,?,?,?,?,?,?,?,?)
  `);
  insertTask.run("Design new homepage",       "Figma mockups for hero, features, pricing", "In Progress","High",    tStr, JSON.stringify(["design","frontend"]), p1, u2, u1);
  insertTask.run("Set up CI/CD pipeline",     "GitHub Actions for staging and prod",        "Todo",       "Medium",  tStr, JSON.stringify(["devops"]),            p1, u3, u1);
  insertTask.run("Write API documentation",   "Swagger/OpenAPI spec for all endpoints",     "Done",       "Low",     null, JSON.stringify(["docs"]),              p1, u1, u1);
  insertTask.run("Fix login bug on Android",  "OAuth token refresh fails silently",          "Blocked",    "Critical",yStr, JSON.stringify(["bug","mobile"]),      p2, u3, u1);
  insertTask.run("Push notification system",  "Firebase integration for reminders",          "Todo",       "High",    tStr, JSON.stringify(["feature","mobile"]),  p2, u1, u1);

  console.log("✅ Database seeded with demo data");
}

module.exports = db;
