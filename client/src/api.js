// Central API client — reads VITE_API_URL from .env (defaults to localhost:3001)
const BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";

function getToken() {
  return localStorage.getItem("tf_token");
}

async function request(method, path, body) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const api = {
  // Auth
  login:   (email, password)         => request("POST", "/api/auth/login",  { email, password }),
  signup:  (name, email, password, role) => request("POST", "/api/auth/signup", { name, email, password, role }),
  me:      ()                        => request("GET",  "/api/auth/me"),

  // Users
  getUsers:   ()           => request("GET",   "/api/users"),
  updateRole: (id, role)   => request("PATCH", `/api/users/${id}/role`, { role }),

  // Projects
  getProjects:    ()             => request("GET",    "/api/projects"),
  getProject:     (id)           => request("GET",    `/api/projects/${id}`),
  createProject:  (data)         => request("POST",   "/api/projects",     data),
  updateProject:  (id, data)     => request("PUT",    `/api/projects/${id}`, data),
  deleteProject:  (id)           => request("DELETE", `/api/projects/${id}`),

  // Tasks
  getTasks:    (params = {})  => request("GET",    "/api/tasks?" + new URLSearchParams(params)),
  getTask:     (id)           => request("GET",    `/api/tasks/${id}`),
  createTask:  (data)         => request("POST",   "/api/tasks",      data),
  updateTask:  (id, data)     => request("PUT",    `/api/tasks/${id}`, data),
  deleteTask:  (id)           => request("DELETE", `/api/tasks/${id}`),
};
