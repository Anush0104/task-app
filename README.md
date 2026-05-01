# TaskFlow — Full-Stack Team Task Manager

A full-stack web app for project & task management with role-based access (Admin/Member).

**Stack:** React + Vite (frontend) · Express + SQLite (backend) · JWT auth

---

## REST API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | — | Register new user |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | ✅ | Current user |
| GET | `/api/users` | ✅ | List users |
| PATCH | `/api/users/:id/role` | Admin | Change user role |
| GET | `/api/projects` | ✅ | List projects |
| POST | `/api/projects` | Admin | Create project |
| PUT | `/api/projects/:id` | Admin | Update project |
| DELETE | `/api/projects/:id` | Admin | Delete project |
| GET | `/api/tasks` | ✅ | List tasks (filterable) |
| POST | `/api/tasks` | ✅ | Create task |
| PUT | `/api/tasks/:id` | ✅ | Update task |
| DELETE | `/api/tasks/:id` | ✅ | Delete task |

---

## Local Development

### Prerequisites
- Node.js 18+
- npm 9+

### 1 — Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/taskflow-fullstack.git
cd taskflow-fullstack

# Install root dev deps (concurrently)
npm install

# Install server deps
cd server && npm install && cd ..

# Install client deps
cd client && npm install && cd ..
```

### 2 — Run both servers at once

```bash
npm run dev
```

This starts:
- **Backend** on `http://localhost:3001`
- **Frontend** on `http://localhost:5173`

The Vite dev server proxies `/api/*` to Express automatically.

### 3 — Demo credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | alex@taskflow.io | admin123 |
| Member | priya@taskflow.io | member123 |

---

## Project Structure

```
taskflow-fullstack/
├── package.json              ← root scripts
├── server/
│   ├── index.js              ← Express entry point
│   ├── db.js                 ← SQLite schema + seed
│   ├── middleware/
│   │   └── auth.js           ← JWT middleware
│   └── routes/
│       ├── auth.js           ← signup / login / me
│       ├── users.js          ← user management
│       ├── projects.js       ← project CRUD
│       └── tasks.js          ← task CRUD
└── client/
    ├── index.html
    ├── vite.config.js        ← includes /api proxy
    ├── .env.development      ← VITE_API_URL=http://localhost:3001
    └── src/
        ├── main.jsx
        ├── App.jsx           ← global state + API calls
        ├── api.js            ← all fetch() calls
        ├── utils.js
        ├── components/       ← Icon, Avatar, Badge, Modal, etc.
        └── views/            ← Dashboard, Tasks, Projects, Users
```

---

## Deploy to Railway

Railway can host both services (or serve the React build from Express).

### Option A — Single service (recommended for Railway free tier)

Build React into Express so one service serves everything.

**railway.json** (add to project root):
```json
{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "npm run start",
    "restartPolicyType": "ON_FAILURE"
  }
}
```

Root `package.json` scripts are already set up:
- `npm run build` → builds `client/dist`
- `npm run start` → starts Express, which serves `client/dist`

**Steps:**

1. Push repo to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select your repo
4. Under **Variables**, add:
   ```
   NODE_ENV=production
   JWT_SECRET=your-random-secret-here
   PORT=3001
   ```
5. Under **Settings → Build Command**: `npm install && npm run build && cd server && npm install`
6. Under **Settings → Start Command**: `npm run start`
7. Click **Deploy** — Railway gives you a live URL in ~2 minutes

### Option B — Two separate services

Deploy `server/` and `client/` as two Railway services, set `VITE_API_URL` on the client build to the server's Railway URL.

---

## Environment Variables

### Server
| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Server port |
| `JWT_SECRET` | `taskflow-dev-secret…` | **Change in production!** |
| `DB_PATH` | `server/taskflow.db` | SQLite file path |
| `CLIENT_URL` | `http://localhost:5173` | CORS allowed origin |
| `NODE_ENV` | `development` | Set to `production` on Railway |

### Client (set at build time)
| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:3001` | Backend URL |
