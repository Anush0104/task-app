import { useState } from "react";
import Icon from "../components/Icon";
import { Field, Input, Select, Btn } from "../components/FormControls";

const LoginScreen = ({ onLogin, onSignup }) => {
  const [tab,      setTab]      = useState("login");
  const [email,    setEmail]    = useState("alex@taskflow.io");
  const [password, setPassword] = useState("admin123");
  const [name,     setName]     = useState("");
  const [role,     setRole]     = useState("Member");
  const [error,    setError]    = useState("");
  const [busy,     setBusy]     = useState(false);

  const handle = async (fn) => {
    setError("");
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError(e.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const handleLogin  = () => handle(() => onLogin(email.trim(), password));
  const handleSignup = () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("All fields are required");
      return;
    }
    handle(() => onSignup(name.trim(), email.trim(), password, role));
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--color-background-tertiary)", fontFamily: "var(--font-sans)", padding: "1rem",
    }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        {/* Branding */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14, background: "#6366f1",
            display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem",
          }}>
            <Icon name="tasks" size={26} color="#fff" />
          </div>
          <h1 style={{ margin: "0 0 6px", fontSize: 26, fontWeight: 700, color: "var(--color-text-primary)" }}>TaskFlow</h1>
          <p style={{ margin: 0, fontSize: 14, color: "var(--color-text-secondary)" }}>Team project &amp; task management</p>
        </div>

        <div style={{
          background: "var(--color-background-primary)", borderRadius: 16,
          border: "0.5px solid var(--color-border-tertiary)", padding: "1.75rem",
        }}>
          {/* Tab switcher */}
          <div style={{ display: "flex", gap: 4, marginBottom: "1.5rem", background: "var(--color-background-secondary)", borderRadius: 10, padding: 4 }}>
            {["login", "signup"].map(t => (
              <button key={t} onClick={() => { setTab(t); setError(""); }} style={{
                flex: 1, padding: "7px 0", borderRadius: 7, border: "none",
                background: tab === t ? "var(--color-background-primary)" : "transparent",
                color: tab === t ? "var(--color-text-primary)" : "var(--color-text-secondary)",
                fontWeight: tab === t ? 600 : 400, fontSize: 14, cursor: "pointer",
                fontFamily: "var(--font-sans)",
                boxShadow: tab === t ? "0 0 0 0.5px var(--color-border-tertiary)" : "none",
              }}>
                {t === "login" ? "Sign in" : "Sign up"}
              </button>
            ))}
          </div>

          {tab === "login" && <>
            <Field label="Email">
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
            </Field>
            <Field label="Password">
              <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••"
                onKeyDown={e => e.key === "Enter" && handleLogin()} />
            </Field>
          </>}

          {tab === "signup" && <>
            <Field label="Full name">
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
            </Field>
            <Field label="Email">
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
            </Field>
            <Field label="Password">
              <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters" />
            </Field>
            <Field label="Role">
              <Select value={role} onChange={e => setRole(e.target.value)}>
                <option>Member</option>
                <option>Admin</option>
              </Select>
            </Field>
          </>}

          {error && (
            <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "8px 12px", background: "#fef2f2", borderRadius: 8, marginBottom: "1rem" }}>
              <Icon name="alert" size={16} color="#ef4444" />
              <span style={{ fontSize: 13, color: "#dc2626" }}>{error}</span>
            </div>
          )}

          <Btn onClick={tab === "login" ? handleLogin : handleSignup} disabled={busy}
            style={{ width: "100%", justifyContent: "center", padding: "10px 0" }}>
            {busy ? "Please wait…" : tab === "login" ? "Sign in" : "Create account"}
          </Btn>

          {tab === "login" && (
            <div style={{ marginTop: "1.25rem", padding: "12px", background: "var(--color-background-secondary)", borderRadius: 8, fontSize: 12, color: "var(--color-text-secondary)" }}>
              <strong style={{ color: "var(--color-text-primary)" }}>Demo accounts:</strong><br />
              Admin: alex@taskflow.io / admin123<br />
              Member: priya@taskflow.io / member123
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
