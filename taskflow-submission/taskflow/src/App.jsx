import { useState, useEffect, useCallback } from "react";

// ─── In-Memory Database ─────────────────────────────────────────────────────
const DB = {
  users: [
    { id: "u1", name: "Alex Rivera", email: "alex@demo.com", password: "demo123", role: "admin", avatar: "AR", color: "#7C3AED" },
    { id: "u2", name: "Sam Chen", email: "sam@demo.com", password: "demo123", role: "member", avatar: "SC", color: "#0EA5E9" },
    { id: "u3", name: "Jordan Lee", email: "jordan@demo.com", password: "demo123", role: "member", avatar: "JL", color: "#10B981" },
  ],
  projects: [
    { id: "p1", name: "Product Redesign", description: "Complete UI/UX overhaul", color: "#7C3AED", ownerId: "u1", members: ["u1","u2","u3"], createdAt: new Date(Date.now() - 10*86400000).toISOString() },
    { id: "p2", name: "API Integration", description: "Connect third-party services", color: "#0EA5E9", ownerId: "u2", members: ["u1","u2"], createdAt: new Date(Date.now() - 5*86400000).toISOString() },
  ],
  tasks: [
    { id: "t1", projectId: "p1", title: "Redesign homepage hero", description: "Create new hero section with updated brand", status: "done", priority: "high", assigneeId: "u2", createdBy: "u1", dueDate: new Date(Date.now() - 2*86400000).toISOString(), createdAt: new Date(Date.now() - 8*86400000).toISOString() },
    { id: "t2", projectId: "p1", title: "Update color system", description: "Implement new design tokens", status: "in-progress", priority: "high", assigneeId: "u3", createdBy: "u1", dueDate: new Date(Date.now() + 3*86400000).toISOString(), createdAt: new Date(Date.now() - 7*86400000).toISOString() },
    { id: "t3", projectId: "p1", title: "Component library audit", description: "Document all existing components", status: "todo", priority: "medium", assigneeId: "u1", createdBy: "u1", dueDate: new Date(Date.now() - 1*86400000).toISOString(), createdAt: new Date(Date.now() - 6*86400000).toISOString() },
    { id: "t4", projectId: "p2", title: "OAuth2 setup", description: "Implement OAuth2 authentication flow", status: "in-progress", priority: "high", assigneeId: "u2", createdBy: "u2", dueDate: new Date(Date.now() + 7*86400000).toISOString(), createdAt: new Date(Date.now() - 4*86400000).toISOString() },
    { id: "t5", projectId: "p2", title: "Write API docs", description: "Document all REST endpoints", status: "todo", priority: "low", assigneeId: "u1", createdBy: "u2", dueDate: new Date(Date.now() + 14*86400000).toISOString(), createdAt: new Date(Date.now() - 3*86400000).toISOString() },
    { id: "t6", projectId: "p1", title: "Accessibility audit", description: "WCAG 2.1 compliance check", status: "todo", priority: "medium", assigneeId: "u2", createdBy: "u1", dueDate: new Date(Date.now() - 3*86400000).toISOString(), createdAt: new Date(Date.now() - 2*86400000).toISOString() },
  ],
};

let nextId = { user: 4, project: 3, task: 7 };
const genId = (type) => { const id = `${type[0]}${nextId[type]++}`; return id; };

// ─── Utilities ──────────────────────────────────────────────────────────────
const isOverdue = (task) => task.status !== "done" && new Date(task.dueDate) < new Date();
const fmtDate = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const fmtDateInput = (d) => new Date(d).toISOString().split("T")[0];
const STATUS_META = {
  "todo": { label: "To Do", color: "#6B7280", bg: "#F3F4F6" },
  "in-progress": { label: "In Progress", color: "#0EA5E9", bg: "#E0F2FE" },
  "done": { label: "Done", color: "#10B981", bg: "#D1FAE5" },
};
const PRIORITY_META = {
  "low": { label: "Low", color: "#6B7280", dot: "#9CA3AF" },
  "medium": { label: "Medium", color: "#F59E0B", dot: "#FCD34D" },
  "high": { label: "High", color: "#EF4444", dot: "#FCA5A5" },
};

// ─── Sub-components ──────────────────────────────────────────────────────────

function Avatar({ user, size = 32 }) {
  if (!user) return <div style={{ width: size, height: size, borderRadius: "50%", background: "#E5E7EB" }} />;
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: user.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.36, fontWeight: 600, color: "#fff", flexShrink: 0, fontFamily: "monospace" }}>
      {user.avatar}
    </div>
  );
}

function Badge({ status }) {
  const m = STATUS_META[status];
  return <span style={{ padding: "2px 10px", borderRadius: 99, fontSize: 11, fontWeight: 600, background: m.bg, color: m.color, letterSpacing: "0.02em" }}>{m.label}</span>;
}

function PriorityDot({ priority }) {
  const m = PRIORITY_META[priority];
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: m.color, fontWeight: 500 }}><span style={{ width: 7, height: 7, borderRadius: "50%", background: m.dot, display: "inline-block" }} />{m.label}</span>;
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "#fff", borderRadius: 16, width: wide ? 600 : 420, maxWidth: "100%", boxShadow: "0 24px 60px rgba(0,0,0,0.18)", overflow: "hidden" }}>
        <div style={{ padding: "20px 24px 16px", borderBottom: "1px solid #F3F4F6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontWeight: 700, fontSize: 16, color: "#111827" }}>{title}</span>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#9CA3AF", lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: 24, maxHeight: "80vh", overflowY: "auto" }}>{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#6B7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle = { width: "100%", padding: "8px 12px", border: "1.5px solid #E5E7EB", borderRadius: 8, fontSize: 14, color: "#111827", background: "#FAFAFA", boxSizing: "border-box", outline: "none", transition: "border-color 0.15s" };
const btnPrimary = { background: "#7C3AED", color: "#fff", border: "none", padding: "9px 20px", borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: "pointer", transition: "opacity 0.15s" };
const btnSecondary = { background: "#F3F4F6", color: "#374151", border: "none", padding: "9px 20px", borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: "pointer" };

// ─── Auth Screen ─────────────────────────────────────────────────────────────
function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "member" });
  const [error, setError] = useState("");

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = () => {
    setError("");
    if (mode === "login") {
      const user = DB.users.find(u => u.email === form.email && u.password === form.password);
      if (!user) return setError("Invalid email or password.");
      onLogin(user);
    } else {
      if (!form.name.trim() || !form.email.trim() || !form.password) return setError("All fields required.");
      if (DB.users.find(u => u.email === form.email)) return setError("Email already registered.");
      const initials = form.name.trim().split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
      const colors = ["#7C3AED","#0EA5E9","#10B981","#F59E0B","#EF4444","#EC4899"];
      const user = { id: genId("user"), name: form.name.trim(), email: form.email, password: form.password, role: form.role, avatar: initials, color: colors[DB.users.length % colors.length] };
      DB.users.push(user);
      onLogin(user);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #F5F3FF 0%, #EFF6FF 50%, #F0FDF4 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div style={{ width: 400, maxWidth: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: "linear-gradient(135deg, #7C3AED, #6D28D9)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", boxShadow: "0 8px 24px rgba(124,58,237,0.3)" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M9 12l2 2 4-4M7 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2h-2M9 3h6v4H9V3z" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: "#111827", margin: 0, letterSpacing: "-0.5px" }}>TaskFlow</h1>
          <p style={{ color: "#6B7280", margin: "4px 0 0", fontSize: 14 }}>Team task management, simplified</p>
        </div>
        <div style={{ background: "#fff", borderRadius: 20, padding: 32, boxShadow: "0 4px 40px rgba(0,0,0,0.08)" }}>
          <div style={{ display: "flex", background: "#F3F4F6", borderRadius: 10, padding: 3, marginBottom: 24 }}>
            {["login","signup"].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(""); }} style={{ flex: 1, padding: "7px 0", borderRadius: 8, border: "none", fontWeight: 600, fontSize: 13, cursor: "pointer", background: mode === m ? "#fff" : "transparent", color: mode === m ? "#7C3AED" : "#6B7280", boxShadow: mode === m ? "0 1px 4px rgba(0,0,0,0.1)" : "none", transition: "all 0.2s" }}>{m === "login" ? "Sign In" : "Sign Up"}</button>
            ))}
          </div>
          {mode === "signup" && <Field label="Full Name"><input style={inputStyle} name="name" value={form.name} onChange={handle} placeholder="Alex Rivera" /></Field>}
          <Field label="Email"><input style={inputStyle} name="email" value={form.email} onChange={handle} type="email" placeholder="you@example.com" /></Field>
          <Field label="Password"><input style={inputStyle} name="password" value={form.password} onChange={handle} type="password" placeholder="••••••••" /></Field>
          {mode === "signup" && (
            <Field label="Role">
              <select style={inputStyle} name="role" value={form.role} onChange={handle}>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </Field>
          )}
          {error && <p style={{ color: "#EF4444", fontSize: 13, marginBottom: 12 }}>{error}</p>}
          <button style={{ ...btnPrimary, width: "100%", padding: "11px", fontSize: 15, marginTop: 4 }} onClick={submit}>{mode === "login" ? "Sign In" : "Create Account"}</button>
          <div style={{ marginTop: 20, padding: "12px 16px", background: "#F9FAFB", borderRadius: 10, fontSize: 12, color: "#6B7280" }}>
            <strong style={{ color: "#374151" }}>Demo accounts:</strong><br />
            alex@demo.com / sam@demo.com / jordan@demo.com<br />
            Password: <strong>demo123</strong> &nbsp;·&nbsp; Alex is Admin
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Task Form ────────────────────────────────────────────────────────────────
function TaskForm({ task, projects, users, currentUser, onSave, onClose }) {
  const isAdmin = currentUser.role === "admin";
  const defaultProject = projects[0]?.id || "";
  const [form, setForm] = useState({
    projectId: task?.projectId || defaultProject,
    title: task?.title || "",
    description: task?.description || "",
    status: task?.status || "todo",
    priority: task?.priority || "medium",
    assigneeId: task?.assigneeId || currentUser.id,
    dueDate: task ? fmtDateInput(task.dueDate) : fmtDateInput(Date.now() + 7*86400000),
  });
  const [err, setErr] = useState("");

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const project = DB.projects.find(p => p.id === form.projectId);
  const projectMembers = users.filter(u => project?.members.includes(u.id));

  const save = () => {
    if (!form.title.trim()) return setErr("Title is required.");
    if (task) {
      Object.assign(task, { ...form, dueDate: new Date(form.dueDate).toISOString() });
    } else {
      DB.tasks.push({ id: genId("task"), ...form, dueDate: new Date(form.dueDate).toISOString(), createdBy: currentUser.id, createdAt: new Date().toISOString() });
    }
    onSave();
  };

  const sel = { ...inputStyle, cursor: "pointer" };

  return (
    <Modal title={task ? "Edit Task" : "New Task"} onClose={onClose} wide>
      {err && <p style={{ color: "#EF4444", fontSize: 13, marginBottom: 12 }}>{err}</p>}
      <Field label="Project">
        <select style={sel} name="projectId" value={form.projectId} onChange={handle}>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </Field>
      <Field label="Title"><input style={inputStyle} name="title" value={form.title} onChange={handle} placeholder="Task title..." /></Field>
      <Field label="Description"><textarea style={{ ...inputStyle, minHeight: 72, resize: "vertical" }} name="description" value={form.description} onChange={handle} placeholder="Optional details..." /></Field>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Status">
          <select style={sel} name="status" value={form.status} onChange={handle}>
            {Object.entries(STATUS_META).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </Field>
        <Field label="Priority">
          <select style={sel} name="priority" value={form.priority} onChange={handle}>
            {Object.entries(PRIORITY_META).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </Field>
        <Field label="Assignee">
          <select style={sel} name="assigneeId" value={form.assigneeId} onChange={handle}>
            {(isAdmin ? projectMembers : [currentUser]).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
        <Field label="Due Date"><input style={inputStyle} name="dueDate" type="date" value={form.dueDate} onChange={handle} /></Field>
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
        <button style={btnSecondary} onClick={onClose}>Cancel</button>
        <button style={btnPrimary} onClick={save}>{task ? "Save Changes" : "Create Task"}</button>
      </div>
    </Modal>
  );
}

// ─── Project Form ─────────────────────────────────────────────────────────────
function ProjectForm({ project, users, currentUser, onSave, onClose }) {
  const [form, setForm] = useState({ name: project?.name || "", description: project?.description || "", color: project?.color || "#7C3AED", members: project?.members || [currentUser.id] });
  const [err, setErr] = useState("");
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const toggleMember = id => setForm(f => ({ ...f, members: f.members.includes(id) ? f.members.filter(m => m !== id) : [...f.members, id] }));
  const COLORS = ["#7C3AED","#0EA5E9","#10B981","#F59E0B","#EF4444","#EC4899","#8B5CF6","#06B6D4"];

  const save = () => {
    if (!form.name.trim()) return setErr("Name is required.");
    if (project) { Object.assign(project, form); }
    else { DB.projects.push({ id: genId("project"), ...form, ownerId: currentUser.id, createdAt: new Date().toISOString() }); }
    onSave();
  };

  return (
    <Modal title={project ? "Edit Project" : "New Project"} onClose={onClose}>
      {err && <p style={{ color: "#EF4444", fontSize: 13, marginBottom: 12 }}>{err}</p>}
      <Field label="Project Name"><input style={inputStyle} name="name" value={form.name} onChange={handle} placeholder="My awesome project" /></Field>
      <Field label="Description"><textarea style={{ ...inputStyle, minHeight: 60, resize: "vertical" }} name="description" value={form.description} onChange={handle} placeholder="What's this project about?" /></Field>
      <Field label="Color">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {COLORS.map(c => <div key={c} onClick={() => setForm(f => ({ ...f, color: c }))} style={{ width: 28, height: 28, borderRadius: 8, background: c, cursor: "pointer", border: form.color === c ? "3px solid #111827" : "3px solid transparent", transition: "border 0.15s" }} />)}
        </div>
      </Field>
      <Field label="Members">
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {users.map(u => (
            <label key={u.id} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "6px 10px", borderRadius: 8, background: form.members.includes(u.id) ? "#F5F3FF" : "transparent" }}>
              <input type="checkbox" checked={form.members.includes(u.id)} onChange={() => toggleMember(u.id)} style={{ accentColor: "#7C3AED" }} />
              <Avatar user={u} size={26} />
              <span style={{ fontSize: 14, color: "#374151" }}>{u.name}</span>
              {u.role === "admin" && <span style={{ fontSize: 11, color: "#7C3AED", background: "#F5F3FF", padding: "1px 7px", borderRadius: 99, fontWeight: 600 }}>Admin</span>}
            </label>
          ))}
        </div>
      </Field>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
        <button style={btnSecondary} onClick={onClose}>Cancel</button>
        <button style={btnPrimary} onClick={save}>{project ? "Save Changes" : "Create Project"}</button>
      </div>
    </Modal>
  );
}

// ─── Task Card ────────────────────────────────────────────────────────────────
function TaskCard({ task, users, currentUser, onEdit, onDelete, onStatusChange }) {
  const assignee = users.find(u => u.id === task.assigneeId);
  const overdue = isOverdue(task);
  const canEdit = currentUser.role === "admin" || task.assigneeId === currentUser.id || task.createdBy === currentUser.id;

  return (
    <div style={{ background: "#fff", border: overdue ? "1.5px solid #FCA5A5" : "1.5px solid #F3F4F6", borderRadius: 12, padding: "14px 16px", marginBottom: 10, transition: "box-shadow 0.15s", cursor: "default" }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)"}
      onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <PriorityDot priority={task.priority} />
            {overdue && <span style={{ fontSize: 10, fontWeight: 700, color: "#EF4444", background: "#FEF2F2", padding: "2px 6px", borderRadius: 99, letterSpacing: "0.05em" }}>OVERDUE</span>}
          </div>
          <p style={{ margin: "0 0 6px", fontWeight: 600, fontSize: 14, color: task.status === "done" ? "#9CA3AF" : "#111827", textDecoration: task.status === "done" ? "line-through" : "none" }}>{task.title}</p>
          {task.description && <p style={{ margin: "0 0 8px", fontSize: 12, color: "#9CA3AF", lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{task.description}</p>}
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <Badge status={task.status} />
            <span style={{ fontSize: 11, color: overdue ? "#EF4444" : "#9CA3AF" }}>Due {fmtDate(task.dueDate)}</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8, flexShrink: 0 }}>
          <Avatar user={assignee} size={28} />
          {canEdit && (
            <div style={{ display: "flex", gap: 4 }}>
              <button onClick={() => onEdit(task)} style={{ background: "#F3F4F6", border: "none", borderRadius: 6, padding: "4px 8px", fontSize: 11, cursor: "pointer", color: "#6B7280", fontWeight: 500 }}>Edit</button>
              {currentUser.role === "admin" && <button onClick={() => onDelete(task.id)} style={{ background: "#FEF2F2", border: "none", borderRadius: 6, padding: "4px 8px", fontSize: 11, cursor: "pointer", color: "#EF4444", fontWeight: 500 }}>Del</button>}
            </div>
          )}
        </div>
      </div>
      {canEdit && (
        <div style={{ display: "flex", gap: 6, marginTop: 10, paddingTop: 10, borderTop: "1px solid #F9FAFB" }}>
          {Object.entries(STATUS_META).map(([k, v]) => (
            <button key={k} onClick={() => onStatusChange(task.id, k)} style={{ flex: 1, padding: "5px 0", border: task.status === k ? `1.5px solid ${v.color}` : "1.5px solid #E5E7EB", borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer", background: task.status === k ? v.bg : "#fff", color: task.status === k ? v.color : "#9CA3AF", transition: "all 0.15s" }}>{v.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Dashboard View ───────────────────────────────────────────────────────────
function DashboardView({ currentUser, users, onNewTask }) {
  const myTasks = DB.tasks.filter(t => t.assigneeId === currentUser.id);
  const overdueTasks = DB.tasks.filter(isOverdue);
  const doneTasks = DB.tasks.filter(t => t.status === "done");
  const allTasks = DB.tasks;

  const stats = [
    { label: "Total Tasks", value: allTasks.length, color: "#7C3AED", bg: "#F5F3FF" },
    { label: "In Progress", value: allTasks.filter(t => t.status === "in-progress").length, color: "#0EA5E9", bg: "#E0F2FE" },
    { label: "Completed", value: doneTasks.length, color: "#10B981", bg: "#D1FAE5" },
    { label: "Overdue", value: overdueTasks.length, color: "#EF4444", bg: "#FEF2F2" },
  ];

  const projectStats = DB.projects.map(p => {
    const tasks = DB.tasks.filter(t => t.projectId === p.id);
    const done = tasks.filter(t => t.status === "done").length;
    return { ...p, total: tasks.length, done, pct: tasks.length ? Math.round((done / tasks.length) * 100) : 0 };
  });

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: "#111827", margin: "0 0 4px", letterSpacing: "-0.5px" }}>Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, {currentUser.name.split(" ")[0]} 👋</h2>
        <p style={{ color: "#6B7280", margin: 0, fontSize: 14 }}>Here's what's happening across your projects.</p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 28 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: "#fff", border: "1.5px solid #F3F4F6", borderRadius: 14, padding: "16px 20px" }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: s.color, marginBottom: 4 }}>{s.value}</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.05em" }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* My Tasks */}
        <div style={{ background: "#fff", border: "1.5px solid #F3F4F6", borderRadius: 16, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#111827" }}>My Tasks</h3>
            <span style={{ fontSize: 12, color: "#6B7280", background: "#F3F4F6", padding: "2px 10px", borderRadius: 99, fontWeight: 600 }}>{myTasks.length}</span>
          </div>
          {myTasks.length === 0 ? <p style={{ color: "#9CA3AF", fontSize: 13, textAlign: "center", padding: "20px 0" }}>No tasks assigned to you</p> : myTasks.slice(0, 5).map(t => {
            const proj = DB.projects.find(p => p.id === t.projectId);
            return (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #F9FAFB" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: proj?.color || "#6B7280", flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: t.status === "done" ? "#9CA3AF" : "#111827", textDecoration: t.status === "done" ? "line-through" : "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</p>
                  <p style={{ margin: 0, fontSize: 11, color: "#9CA3AF" }}>{proj?.name} · Due {fmtDate(t.dueDate)}</p>
                </div>
                <Badge status={t.status} />
              </div>
            );
          })}
        </div>

        {/* Project Progress */}
        <div style={{ background: "#fff", border: "1.5px solid #F3F4F6", borderRadius: 16, padding: 20 }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#111827" }}>Project Progress</h3>
          {projectStats.map(p => (
            <div key={p.id} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: p.color }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>{p.name}</span>
                </div>
                <span style={{ fontSize: 12, color: "#6B7280" }}>{p.done}/{p.total} tasks</span>
              </div>
              <div style={{ height: 6, background: "#F3F4F6", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ height: "100%", background: p.color, borderRadius: 99, width: `${p.pct}%`, transition: "width 0.5s" }} />
              </div>
            </div>
          ))}
          {overdueTasks.length > 0 && (
            <div style={{ marginTop: 16, padding: "10px 14px", background: "#FEF2F2", borderRadius: 10, borderLeft: "3px solid #EF4444" }}>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#EF4444" }}>⚠ {overdueTasks.length} overdue task{overdueTasks.length > 1 ? "s" : ""} need attention</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Project View ─────────────────────────────────────────────────────────────
function ProjectView({ project, currentUser, users, onEditProject, onDeleteProject }) {
  const [editTask, setEditTask] = useState(null);
  const [showNewTask, setShowNewTask] = useState(false);
  const [filter, setFilter] = useState("all");
  const [refresh, setRefresh] = useState(0);

  const isAdmin = currentUser.role === "admin";
  const isOwner = project.ownerId === currentUser.id;
  const isMember = project.members.includes(currentUser.id);
  const tasks = DB.tasks.filter(t => t.projectId === project.id && (filter === "all" || t.status === filter));
  const members = users.filter(u => project.members.includes(u.id));

  const deleteTask = (id) => { DB.tasks.splice(DB.tasks.findIndex(t => t.id === id), 1); setRefresh(r => r+1); };
  const statusChange = (id, status) => { const t = DB.tasks.find(t => t.id === id); if (t) t.status = status; setRefresh(r => r+1); };

  if (!isMember && !isAdmin) return (
    <div style={{ textAlign: "center", padding: "60px 20px" }}>
      <div style={{ fontSize: 40, marginBottom: 16 }}>🔒</div>
      <p style={{ color: "#6B7280", fontSize: 15 }}>You're not a member of this project.</p>
    </div>
  );

  const grouped = {
    "todo": tasks.filter(t => t.status === "todo"),
    "in-progress": tasks.filter(t => t.status === "in-progress"),
    "done": tasks.filter(t => t.status === "done"),
  };

  return (
    <div>
      {(editTask || showNewTask) && (
        <TaskForm task={editTask} projects={[project]} users={users} currentUser={currentUser} onSave={() => { setEditTask(null); setShowNewTask(false); setRefresh(r => r+1); }} onClose={() => { setEditTask(null); setShowNewTask(false); }} />
      )}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24, gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: project.color, flexShrink: 0 }} />
          <div>
            <h2 style={{ margin: "0 0 2px", fontSize: 20, fontWeight: 800, color: "#111827", letterSpacing: "-0.3px" }}>{project.name}</h2>
            <p style={{ margin: 0, fontSize: 13, color: "#9CA3AF" }}>{project.description}</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ display: "flex" }}>
            {members.slice(0, 5).map((u, i) => <div key={u.id} style={{ marginLeft: i ? -8 : 0, zIndex: members.length - i }}><Avatar user={u} size={28} /></div>)}
          </div>
          {(isAdmin || isOwner) && <button style={btnSecondary} onClick={onEditProject}>Edit</button>}
          {isAdmin && <button style={{ ...btnSecondary, color: "#EF4444" }} onClick={onDeleteProject}>Delete</button>}
          {isMember && <button style={btnPrimary} onClick={() => setShowNewTask(true)}>+ New Task</button>}
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" }}>
        {[["all","All"], ["todo","To Do"], ["in-progress","In Progress"], ["done","Done"]].map(([k, label]) => (
          <button key={k} onClick={() => setFilter(k)} style={{ padding: "6px 14px", borderRadius: 99, border: filter === k ? "none" : "1.5px solid #E5E7EB", background: filter === k ? "#7C3AED" : "#fff", color: filter === k ? "#fff" : "#6B7280", fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.15s" }}>{label}</button>
        ))}
        <span style={{ marginLeft: "auto", fontSize: 13, color: "#9CA3AF", alignSelf: "center" }}>{tasks.length} tasks</span>
      </div>

      {filter === "all" ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {Object.entries(grouped).map(([status, list]) => (
            <div key={status}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: STATUS_META[status].color, textTransform: "uppercase", letterSpacing: "0.05em" }}>{STATUS_META[status].label}</span>
                <span style={{ background: STATUS_META[status].bg, color: STATUS_META[status].color, fontSize: 11, fontWeight: 700, padding: "1px 7px", borderRadius: 99 }}>{list.length}</span>
              </div>
              {list.map(t => <TaskCard key={t.id + refresh} task={t} users={users} currentUser={currentUser} onEdit={setEditTask} onDelete={deleteTask} onStatusChange={statusChange} />)}
              {list.length === 0 && <div style={{ border: "2px dashed #E5E7EB", borderRadius: 12, padding: "20px", textAlign: "center", color: "#D1D5DB", fontSize: 13 }}>No tasks</div>}
            </div>
          ))}
        </div>
      ) : (
        <div>{tasks.map(t => <TaskCard key={t.id + refresh} task={t} users={users} currentUser={currentUser} onEdit={setEditTask} onDelete={deleteTask} onStatusChange={statusChange} />)}</div>
      )}
    </div>
  );
}

// ─── Team View (Admin Only) ────────────────────────────────────────────────────
function TeamView({ currentUser, users, onRefresh }) {
  if (currentUser.role !== "admin") return (
    <div style={{ textAlign: "center", padding: "60px 20px" }}>
      <div style={{ fontSize: 40, marginBottom: 16 }}>🔒</div>
      <p style={{ color: "#6B7280", fontSize: 15 }}>Only admins can manage team members.</p>
    </div>
  );

  const toggleRole = (user) => {
    if (user.id === currentUser.id) return;
    user.role = user.role === "admin" ? "member" : "admin";
    onRefresh();
  };

  return (
    <div>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: "#111827", margin: "0 0 20px", letterSpacing: "-0.3px" }}>Team Members</h2>
      <div style={{ background: "#fff", border: "1.5px solid #F3F4F6", borderRadius: 16, overflow: "hidden" }}>
        {users.map((u, i) => {
          const taskCount = DB.tasks.filter(t => t.assigneeId === u.id).length;
          const doneCount = DB.tasks.filter(t => t.assigneeId === u.id && t.status === "done").length;
          const projectCount = DB.projects.filter(p => p.members.includes(u.id)).length;
          return (
            <div key={u.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px 24px", borderBottom: i < users.length - 1 ? "1px solid #F9FAFB" : "none" }}>
              <Avatar user={u} size={44} />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                  <span style={{ fontWeight: 700, fontSize: 15, color: "#111827" }}>{u.name}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: u.role === "admin" ? "#F5F3FF" : "#F3F4F6", color: u.role === "admin" ? "#7C3AED" : "#6B7280" }}>{u.role}</span>
                  {u.id === currentUser.id && <span style={{ fontSize: 11, color: "#9CA3AF" }}>(you)</span>}
                </div>
                <span style={{ fontSize: 12, color: "#9CA3AF" }}>{u.email}</span>
              </div>
              <div style={{ display: "flex", gap: 20, textAlign: "center" }}>
                {[["Projects", projectCount, "#7C3AED"], ["Tasks", taskCount, "#0EA5E9"], ["Done", doneCount, "#10B981"]].map(([l, v, c]) => (
                  <div key={l}><div style={{ fontSize: 20, fontWeight: 800, color: c }}>{v}</div><div style={{ fontSize: 10, color: "#9CA3AF", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{l}</div></div>
                ))}
              </div>
              {u.id !== currentUser.id && (
                <button onClick={() => toggleRole(u)} style={{ ...btnSecondary, fontSize: 12, padding: "6px 14px" }}>
                  Make {u.role === "admin" ? "Member" : "Admin"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState("dashboard");
  const [selectedProject, setSelectedProject] = useState(null);
  const [showNewProject, setShowNewProject] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const [showNewTask, setShowNewTask] = useState(false);
  const tick = useCallback(() => setRefresh(r => r+1), []);

  if (!currentUser) return <AuthScreen onLogin={setCurrentUser} />;

  const userProjects = currentUser.role === "admin" ? DB.projects : DB.projects.filter(p => p.members.includes(currentUser.id));
  const navItems = [
    { key: "dashboard", label: "Dashboard", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
    { key: "team", label: "Team", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0" },
  ];

  const deleteProject = (id) => {
    DB.projects.splice(DB.projects.findIndex(p => p.id === id), 1);
    DB.tasks = DB.tasks.filter(t => t.projectId !== id);
    setView("dashboard");
    setSelectedProject(null);
    tick();
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F9FAFB", fontFamily: "'Segoe UI', system-ui, sans-serif", display: "flex" }}>
      {(showNewProject || editingProject) && (
        <ProjectForm project={editingProject} users={DB.users} currentUser={currentUser} onSave={() => { setShowNewProject(false); setEditingProject(null); tick(); if (editingProject && selectedProject) setSelectedProject({ ...editingProject }); }} onClose={() => { setShowNewProject(false); setEditingProject(null); }} />
      )}
      {showNewTask && (
        <TaskForm task={null} projects={userProjects} users={DB.users} currentUser={currentUser} onSave={() => { setShowNewTask(false); tick(); }} onClose={() => setShowNewTask(false)} />
      )}

      {/* Sidebar */}
      <div style={{ width: 240, background: "#fff", borderRight: "1.5px solid #F3F4F6", display: "flex", flexDirection: "column", position: "fixed", top: 0, left: 0, bottom: 0, zIndex: 100 }}>
        <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid #F9FAFB" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, #7C3AED, #6D28D9)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 12l2 2 4-4M7 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2h-2M9 3h6v4H9V3z" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span style={{ fontWeight: 800, fontSize: 15, color: "#111827", letterSpacing: "-0.3px" }}>TaskFlow</span>
          </div>
        </div>

        <nav style={{ padding: "12px 12px", flex: 1, overflowY: "auto" }}>
          {navItems.map(item => (
            <button key={item.key} onClick={() => { setView(item.key); setSelectedProject(null); }} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 10, border: "none", background: view === item.key && !selectedProject ? "#F5F3FF" : "transparent", color: view === item.key && !selectedProject ? "#7C3AED" : "#6B7280", fontWeight: 600, fontSize: 14, cursor: "pointer", textAlign: "left", marginBottom: 2, transition: "all 0.15s" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={item.icon} /></svg>
              {item.label}
            </button>
          ))}

          <div style={{ margin: "16px 0 8px", padding: "0 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.1em" }}>Projects</span>
            {currentUser.role === "admin" && <button onClick={() => setShowNewProject(true)} style={{ background: "none", border: "none", color: "#7C3AED", cursor: "pointer", fontSize: 18, lineHeight: 1, padding: 0 }}>+</button>}
          </div>

          {userProjects.map(p => (
            <button key={p.id} onClick={() => { setView("project"); setSelectedProject(p); }} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "7px 12px", borderRadius: 10, border: "none", background: selectedProject?.id === p.id ? "#F5F3FF" : "transparent", color: selectedProject?.id === p.id ? "#7C3AED" : "#374151", fontWeight: selectedProject?.id === p.id ? 700 : 500, fontSize: 13, cursor: "pointer", textAlign: "left", marginBottom: 2, transition: "all 0.15s" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color, flexShrink: 0 }} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>{p.name}</span>
              <span style={{ fontSize: 11, color: "#9CA3AF", background: "#F3F4F6", padding: "1px 6px", borderRadius: 99, flexShrink: 0 }}>{DB.tasks.filter(t => t.projectId === p.id).length}</span>
            </button>
          ))}

          {userProjects.length === 0 && <p style={{ fontSize: 12, color: "#D1D5DB", padding: "8px 12px" }}>No projects yet</p>}
        </nav>

        <div style={{ padding: "12px 16px", borderTop: "1px solid #F9FAFB" }}>
          <button onClick={() => setShowNewTask(true)} style={{ ...btnPrimary, width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginBottom: 10 }}>
            <span style={{ fontSize: 16 }}>+</span> New Task
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Avatar user={currentUser} size={32} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{currentUser.name}</p>
              <p style={{ margin: 0, fontSize: 11, color: "#9CA3AF" }}>{currentUser.role}</p>
            </div>
            <button onClick={() => setCurrentUser(null)} style={{ background: "none", border: "none", color: "#9CA3AF", cursor: "pointer", fontSize: 12, padding: "4px 8px", borderRadius: 6, background: "#F3F4F6" }}>Out</button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ marginLeft: 240, flex: 1, padding: "32px 36px", maxWidth: "calc(100vw - 240px)", boxSizing: "border-box" }}>
        {view === "dashboard" && <DashboardView key={refresh} currentUser={currentUser} users={DB.users} onNewTask={() => setShowNewTask(true)} />}
        {view === "team" && <TeamView key={refresh} currentUser={currentUser} users={DB.users} onRefresh={tick} />}
        {view === "project" && selectedProject && (
          <ProjectView key={selectedProject.id + refresh} project={selectedProject} currentUser={currentUser} users={DB.users}
            onEditProject={() => setEditingProject(selectedProject)}
            onDeleteProject={() => { if (window.confirm(`Delete "${selectedProject.name}"?`)) deleteProject(selectedProject.id); }}
          />
        )}
      </div>
    </div>
  );
}
