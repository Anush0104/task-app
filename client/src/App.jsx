import { useState, useEffect, useCallback } from "react";
import { api } from "./api";

import Sidebar          from "./components/Sidebar";
import TaskFormModal    from "./components/TaskFormModal";
import ProjectFormModal from "./components/ProjectFormModal";

import LoginScreen  from "./views/LoginScreen";
import Dashboard    from "./views/Dashboard";
import TasksView    from "./views/TasksView";
import ProjectsView from "./views/ProjectsView";
import UsersView    from "./views/UsersView";

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [users,    setUsers]    = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks,    setTasks]    = useState([]);
  const [loading,  setLoading]  = useState(false);

  const [activeView, setActiveView] = useState("dashboard");
  const [taskModal,    setTaskModal]    = useState({ open: false, task: null });
  const [projectModal, setProjectModal] = useState({ open: false, project: null });

  // ── On mount: restore session from token ──────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem("tf_token");
    if (token) {
      api.me()
        .then(user => { setCurrentUser(user); })
        .catch(() => localStorage.removeItem("tf_token"))
        .finally(() => setAuthChecked(true));
    } else {
      setAuthChecked(true);
    }
  }, []);

  // ── Load all data after login ─────────────────────────────────────────────
  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [u, p, t] = await Promise.all([
        api.getUsers(),
        api.getProjects(),
        api.getTasks(),
      ]);
      setUsers(u);
      setProjects(p);
      setTasks(t);
    } catch (e) {
      console.error("Load error", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser) loadAll();
  }, [currentUser, loadAll]);

  // ── Auth ──────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const { token, user } = await api.login(email, password);
    localStorage.setItem("tf_token", token);
    setCurrentUser(user);
  };

  const signup = async (name, email, password, role) => {
    const { token, user } = await api.signup(name, email, password, role);
    localStorage.setItem("tf_token", token);
    setCurrentUser(user);
  };

  const logout = () => {
    localStorage.removeItem("tf_token");
    setCurrentUser(null);
    setUsers([]); setProjects([]); setTasks([]);
  };

  // ── Tasks ─────────────────────────────────────────────────────────────────
  const saveTask = async (data) => {
    if (data.id) {
      const updated = await api.updateTask(data.id, data);
      setTasks(ts => ts.map(t => t.id === updated.id ? updated : t));
    } else {
      const created = await api.createTask(data);
      setTasks(ts => [created, ...ts]);
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    await api.deleteTask(id);
    setTasks(ts => ts.filter(t => t.id !== id));
  };

  const changeStatus = async (id, status) => {
    const updated = await api.updateTask(id, { status });
    setTasks(ts => ts.map(t => t.id === updated.id ? updated : t));
  };

  // ── Projects ──────────────────────────────────────────────────────────────
  const saveProject = async (data) => {
    const payload = {
      name:        data.name,
      description: data.description,
      color:       data.color,
      memberIds:   data.members?.map(m => m.id || m) ?? [],
    };
    if (data.id) {
      const updated = await api.updateProject(data.id, payload);
      setProjects(ps => ps.map(p => p.id === updated.id ? updated : p));
    } else {
      const created = await api.createProject(payload);
      setProjects(ps => [created, ...ps]);
    }
  };

  const deleteProject = async (id) => {
    if (!window.confirm("Delete this project and all its tasks?")) return;
    await api.deleteProject(id);
    setProjects(ps => ps.filter(p => p.id !== id));
    setTasks(ts => ts.filter(t => t.project_id !== id));
  };

  // ── Role ──────────────────────────────────────────────────────────────────
  const changeRole = async (uid, role) => {
    const updated = await api.updateRole(uid, role);
    setUsers(us => us.map(u => u.id === updated.id ? updated : u));
    if (currentUser.id === updated.id) setCurrentUser(u => ({ ...u, role: updated.role }));
  };

  // ── Loading / Auth gate ───────────────────────────────────────────────────
  if (!authChecked) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", fontFamily: "system-ui" }}>
        <p style={{ color: "#6b7280" }}>Loading…</p>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen onLogin={login} onSignup={signup} />;
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--color-background-tertiary)", fontFamily: "var(--font-sans)" }}>
      <Sidebar
        active={activeView}
        setActive={setActiveView}
        currentUser={currentUser}
        onLogout={logout}
        projects={projects}
        tasks={tasks}
      />

      <main style={{ flex: 1, padding: "2rem", overflowY: "auto", minWidth: 0 }}>
        {loading && (
          <div style={{ textAlign: "center", padding: "4rem", color: "#6b7280", fontSize: 14 }}>Loading data…</div>
        )}

        {!loading && activeView === "dashboard" && (
          <Dashboard
            tasks={tasks} projects={projects} users={users} currentUser={currentUser}
            onNewTask={() => setTaskModal({ open: true, task: null })}
          />
        )}
        {!loading && activeView === "tasks" && (
          <TasksView
            tasks={tasks} projects={projects} users={users} currentUser={currentUser}
            onNew={() => setTaskModal({ open: true, task: null })}
            onEdit={t => setTaskModal({ open: true, task: t })}
            onDelete={deleteTask}
            onStatusChange={changeStatus}
          />
        )}
        {!loading && activeView === "projects" && (
          <ProjectsView
            projects={projects} tasks={tasks} users={users} currentUser={currentUser}
            onNew={() => setProjectModal({ open: true, project: null })}
            onEdit={p => setProjectModal({ open: true, project: p })}
            onDelete={deleteProject}
          />
        )}
        {!loading && activeView === "users" && (
          <UsersView users={users} tasks={tasks} currentUser={currentUser} onRoleChange={changeRole} />
        )}
      </main>
      <TaskFormModal
        open={taskModal.open}
        onClose={() => setTaskModal({ open: false, task: null })}
        task={taskModal.task}
        projects={projects} users={users} currentUser={currentUser}
        onSave={saveTask}
      />
      <ProjectFormModal
        open={projectModal.open}
        onClose={() => setProjectModal({ open: false, project: null })}
        project={projectModal.project}
        users={users} currentUser={currentUser}
        onSave={saveProject}
      />
    </div>
  );
}