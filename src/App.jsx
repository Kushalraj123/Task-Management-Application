import { useState, useEffect, useRef } from "react";

const PRIORITIES = ["Low", "Medium", "High"];
const STATUSES = ["Todo", "In Progress", "Done"];

const STATUS_COLORS = {
  "Todo": { bg: "#1e293b", text: "#94a3b8", border: "#334155" },
  "In Progress": { bg: "#1c2a1a", text: "#86efac", border: "#166534" },
  "Done": { bg: "#1e1b2e", text: "#a78bfa", border: "#5b21b6" },
};

const PRIORITY_COLORS = {
  "Low": { bg: "#0f172a", text: "#64748b", dot: "#475569" },
  "Medium": { bg: "#1c1a0f", text: "#fbbf24", dot: "#d97706" },
  "High": { bg: "#1f0f0f", text: "#f87171", dot: "#dc2626" },
};

const DEMO_USER = { name: "Kushal", email: "kushal@demo.com", password: "demo123" };

const INITIAL_TASKS = [
  { id: 1, title: "Design YOLOv8 pipeline", description: "Set up training pipeline for RDD2022 road damage dataset", status: "Done", priority: "High", due: "2026-04-10", createdAt: Date.now() - 500000 },
  { id: 2, title: "Streamlit frontend integration", description: "Build Streamlit UI with Folium map for damage visualization", status: "In Progress", priority: "High", due: "2026-05-20", createdAt: Date.now() - 200000 },
  { id: 3, title: "Grad-CAM visualization", description: "Integrate Grad-CAM saliency maps into deepfake detector", status: "In Progress", priority: "Medium", due: "2026-05-25", createdAt: Date.now() - 100000 },
  { id: 4, title: "Deploy to Hugging Face Spaces", description: "Package and deploy final model with demo interface", status: "Todo", priority: "Medium", due: "2026-06-01", createdAt: Date.now() - 50000 },
  { id: 5, title: "Write project documentation", description: "README, architecture diagram, and usage guide", status: "Todo", priority: "Low", due: "2026-06-10", createdAt: Date.now() },
];

let nextId = 6;

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body { background: #080c14; color: #e2e8f0; font-family: 'Syne', sans-serif; min-height: 100vh; }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: #0f172a; }
  ::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; }

  .app { min-height: 100vh; background: #080c14; }

  /* AUTH */
  .auth-bg {
    min-height: 100vh;
    background: #080c14;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
  }
  .auth-grid {
    position: absolute; inset: 0;
    background-image: linear-gradient(#1e293b22 1px, transparent 1px), linear-gradient(90deg, #1e293b22 1px, transparent 1px);
    background-size: 48px 48px;
  }
  .auth-glow {
    position: absolute;
    width: 600px; height: 600px;
    background: radial-gradient(circle, #f59e0b0a 0%, transparent 70%);
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    pointer-events: none;
  }
  .auth-card {
    position: relative;
    background: #0f172a;
    border: 1px solid #1e293b;
    border-radius: 16px;
    padding: 48px;
    width: 420px;
    animation: fadeUp 0.4s ease;
  }
  @keyframes fadeUp { from { opacity:0; transform: translateY(20px); } to { opacity:1; transform: translateY(0); } }
  @keyframes slideIn { from { opacity:0; transform: translateX(-12px); } to { opacity:1; transform: translateX(0); } }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }

  .auth-logo { display: flex; align-items: center; gap: 10px; margin-bottom: 32px; }
  .auth-logo-mark {
    width: 36px; height: 36px;
    background: #f59e0b;
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-family: 'JetBrains Mono', monospace;
    font-size: 14px; font-weight: 500; color: #080c14;
  }
  .auth-logo-text { font-size: 18px; font-weight: 700; letter-spacing: -0.5px; color: #f1f5f9; }

  .auth-title { font-size: 26px; font-weight: 700; color: #f1f5f9; margin-bottom: 6px; }
  .auth-subtitle { font-size: 14px; color: #64748b; margin-bottom: 32px; }

  .auth-label { display: block; font-size: 12px; font-weight: 500; color: #94a3b8; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 8px; }
  .auth-input {
    width: 100%; padding: 12px 14px; background: #1e293b; border: 1px solid #334155;
    border-radius: 8px; color: #f1f5f9; font-family: 'Syne', sans-serif; font-size: 14px;
    outline: none; transition: border-color 0.2s;
    margin-bottom: 16px;
  }
  .auth-input:focus { border-color: #f59e0b; }
  .auth-input::placeholder { color: #475569; }

  .auth-btn {
    width: 100%; padding: 13px; background: #f59e0b; border: none; border-radius: 8px;
    color: #080c14; font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700;
    cursor: pointer; transition: background 0.2s, transform 0.1s;
    margin-top: 4px;
  }
  .auth-btn:hover { background: #fbbf24; }
  .auth-btn:active { transform: scale(0.99); }

  .auth-switch { text-align: center; margin-top: 20px; font-size: 13px; color: #64748b; }
  .auth-switch span { color: #f59e0b; cursor: pointer; font-weight: 600; }
  .auth-switch span:hover { text-decoration: underline; }
  .auth-error { background: #1f0f0f; border: 1px solid #7f1d1d; border-radius: 6px; padding: 10px 14px; color: #fca5a5; font-size: 13px; margin-bottom: 16px; }

  /* HEADER */
  .header {
    background: #0a0f1a;
    border-bottom: 1px solid #1e293b;
    padding: 0 32px;
    height: 60px;
    display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 50;
  }
  .header-left { display: flex; align-items: center; gap: 14px; }
  .header-logo-mark {
    width: 30px; height: 30px; background: #f59e0b; border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
    font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 500; color: #080c14;
  }
  .header-title { font-size: 16px; font-weight: 700; color: #f1f5f9; letter-spacing: -0.3px; }
  .header-right { display: flex; align-items: center; gap: 16px; }
  .header-user { font-size: 13px; color: #94a3b8; }
  .header-user strong { color: #f59e0b; }
  .logout-btn {
    padding: 7px 14px; background: transparent; border: 1px solid #334155; border-radius: 6px;
    color: #94a3b8; font-family: 'Syne', sans-serif; font-size: 12px; cursor: pointer;
    transition: all 0.2s;
  }
  .logout-btn:hover { border-color: #f87171; color: #f87171; }

  /* MAIN */
  .main { padding: 28px 32px; max-width: 1200px; margin: 0 auto; }

  /* STATS */
  .stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 28px; }
  .stat-card {
    background: #0f172a; border: 1px solid #1e293b; border-radius: 10px;
    padding: 16px 20px; animation: fadeUp 0.4s ease both;
  }
  .stat-label { font-size: 11px; font-weight: 500; color: #64748b; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 6px; }
  .stat-value { font-size: 28px; font-weight: 700; color: #f1f5f9; font-family: 'JetBrains Mono', monospace; }
  .stat-value.amber { color: #f59e0b; }
  .stat-value.green { color: #4ade80; }
  .stat-value.purple { color: #a78bfa; }

  /* TOOLBAR */
  .toolbar { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; }
  .add-btn {
    padding: 10px 18px; background: #f59e0b; border: none; border-radius: 8px;
    color: #080c14; font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 700;
    cursor: pointer; display: flex; align-items: center; gap: 6px; transition: all 0.2s;
  }
  .add-btn:hover { background: #fbbf24; }
  .filter-group { display: flex; align-items: center; gap: 6px; margin-left: auto; }
  .filter-label { font-size: 12px; color: #64748b; }
  .filter-pill {
    padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: 500;
    cursor: pointer; border: 1px solid #334155; color: #64748b; background: transparent;
    font-family: 'Syne', sans-serif; transition: all 0.2s;
  }
  .filter-pill.active { background: #1e293b; border-color: #f59e0b; color: #f59e0b; }
  .filter-pill:hover:not(.active) { border-color: #475569; color: #94a3b8; }
  .search-input {
    padding: 8px 14px; background: #0f172a; border: 1px solid #1e293b; border-radius: 8px;
    color: #f1f5f9; font-family: 'Syne', sans-serif; font-size: 13px; outline: none;
    width: 200px; transition: border-color 0.2s;
  }
  .search-input:focus { border-color: #475569; }
  .search-input::placeholder { color: #475569; }

  /* TASK LIST */
  .section-header {
    display: flex; align-items: center; gap: 10px; margin-bottom: 14px;
  }
  .section-title { font-size: 13px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #64748b; }
  .section-count {
    font-size: 11px; font-family: 'JetBrains Mono', monospace;
    background: #1e293b; color: #64748b; padding: 2px 8px; border-radius: 10px;
  }

  .task-card {
    background: #0f172a; border: 1px solid #1e293b; border-radius: 10px;
    padding: 16px 20px; margin-bottom: 8px; cursor: pointer;
    transition: border-color 0.2s, transform 0.1s;
    animation: slideIn 0.25s ease both;
    display: flex; align-items: flex-start; gap: 14px;
  }
  .task-card:hover { border-color: #334155; transform: translateX(2px); }
  .task-card.done { opacity: 0.6; }

  .task-check {
    width: 18px; height: 18px; border-radius: 4px; border: 1.5px solid #334155;
    flex-shrink: 0; margin-top: 2px; cursor: pointer; display: flex;
    align-items: center; justify-content: center; transition: all 0.2s;
  }
  .task-check.checked { background: #f59e0b; border-color: #f59e0b; }
  .task-check.checked::after { content: '✓'; font-size: 11px; color: #080c14; font-weight: 700; }
  .task-check:hover:not(.checked) { border-color: #f59e0b; }

  .task-body { flex: 1; min-width: 0; }
  .task-title { font-size: 14px; font-weight: 600; color: #f1f5f9; margin-bottom: 4px; }
  .task-title.done { text-decoration: line-through; color: #64748b; }
  .task-desc { font-size: 12px; color: #64748b; margin-bottom: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .task-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

  .badge {
    padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: 500;
    font-family: 'JetBrains Mono', monospace; letter-spacing: 0.02em;
  }
  .badge-status { }
  .badge-priority { }

  .task-due { font-size: 11px; color: #475569; font-family: 'JetBrains Mono', monospace; }
  .task-due.overdue { color: #f87171; }

  .task-actions { display: flex; align-items: center; gap: 6px; opacity: 0; transition: opacity 0.15s; }
  .task-card:hover .task-actions { opacity: 1; }
  .icon-btn {
    width: 28px; height: 28px; border-radius: 6px; border: 1px solid #1e293b;
    background: transparent; cursor: pointer; display: flex; align-items: center;
    justify-content: center; transition: all 0.15s; font-size: 13px;
  }
  .icon-btn:hover { background: #1e293b; }
  .icon-btn.edit:hover { border-color: #f59e0b; color: #f59e0b; }
  .icon-btn.delete:hover { border-color: #f87171; color: #f87171; }
  .icon-btn svg { width: 13px; height: 13px; stroke: currentColor; stroke-width: 2; fill: none; }

  /* EMPTY */
  .empty { text-align: center; padding: 60px 20px; color: #475569; }
  .empty-icon { font-size: 40px; margin-bottom: 12px; }
  .empty-title { font-size: 15px; font-weight: 600; color: #64748b; margin-bottom: 6px; }
  .empty-sub { font-size: 13px; }

  /* MODAL */
  .modal-overlay {
    position: fixed; inset: 0; background: #00000088; backdrop-filter: blur(4px);
    z-index: 100; display: flex; align-items: center; justify-content: center;
    padding: 20px;
  }
  .modal {
    background: #0f172a; border: 1px solid #1e293b; border-radius: 14px;
    width: 100%; max-width: 480px; padding: 28px;
    animation: fadeUp 0.25s ease;
  }
  .modal-title { font-size: 18px; font-weight: 700; color: #f1f5f9; margin-bottom: 24px; }
  .modal-label { display: block; font-size: 11px; font-weight: 500; color: #64748b; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 6px; }
  .modal-input, .modal-textarea, .modal-select {
    width: 100%; padding: 10px 12px; background: #1e293b; border: 1px solid #334155;
    border-radius: 8px; color: #f1f5f9; font-family: 'Syne', sans-serif; font-size: 14px;
    outline: none; transition: border-color 0.2s; margin-bottom: 16px;
  }
  .modal-input:focus, .modal-textarea:focus, .modal-select:focus { border-color: #f59e0b; }
  .modal-input::placeholder, .modal-textarea::placeholder { color: #475569; }
  .modal-textarea { min-height: 80px; resize: vertical; }
  .modal-select option { background: #1e293b; }
  .modal-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .modal-actions { display: flex; gap: 10px; margin-top: 8px; }
  .modal-save {
    flex: 1; padding: 11px; background: #f59e0b; border: none; border-radius: 8px;
    color: #080c14; font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700;
    cursor: pointer; transition: background 0.2s;
  }
  .modal-save:hover { background: #fbbf24; }
  .modal-cancel {
    padding: 11px 20px; background: transparent; border: 1px solid #334155; border-radius: 8px;
    color: #94a3b8; font-family: 'Syne', sans-serif; font-size: 14px; cursor: pointer;
    transition: all 0.2s;
  }
  .modal-cancel:hover { border-color: #475569; color: #f1f5f9; }

  /* KANBAN */
  .columns { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
  .column { }
  .column-header {
    display: flex; align-items: center; gap: 10px; margin-bottom: 14px;
    padding: 10px 14px; border-radius: 8px; border: 1px solid;
  }
  .col-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .col-title { font-size: 13px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; }
  .col-count { font-size: 11px; font-family: 'JetBrains Mono', monospace; margin-left: auto; opacity: 0.6; }

  /* VIEW TOGGLE */
  .view-toggle { display: flex; gap: 4px; background: #0f172a; border: 1px solid #1e293b; border-radius: 8px; padding: 3px; }
  .view-btn {
    padding: 6px 10px; border-radius: 5px; border: none; background: transparent;
    cursor: pointer; font-size: 12px; color: #64748b; font-family: 'Syne', sans-serif;
    transition: all 0.15s; display: flex; align-items: center; gap: 5px;
  }
  .view-btn.active { background: #1e293b; color: #f1f5f9; }
  .view-btn svg { width: 13px; height: 13px; stroke: currentColor; stroke-width: 2; fill: none; }

  /* TAG */
  .tag-todo { background: #1e293b; color: #94a3b8; border: 1px solid #334155; }
  .tag-inprogress { background: #1c2a1a; color: #86efac; border: 1px solid #166534; }
  .tag-done { background: #1e1b2e; color: #a78bfa; border: 1px solid #5b21b6; }
  .pri-low { background: #0f172a; color: #64748b; border: 1px solid #1e293b; }
  .pri-medium { background: #1c1a0f; color: #fbbf24; border: 1px solid #78350f; }
  .pri-high { background: #1f0f0f; color: #f87171; border: 1px solid #7f1d1d; }
`;

function StatusBadge({ status }) {
  const cls = status === "Todo" ? "tag-todo" : status === "In Progress" ? "tag-inprogress" : "tag-done";
  return <span className={`badge ${cls}`}>{status}</span>;
}

function PriorityBadge({ priority }) {
  const cls = priority === "Low" ? "pri-low" : priority === "Medium" ? "pri-medium" : "pri-high";
  return <span className={`badge ${cls}`}>{priority}</span>;
}

function EditIcon() {
  return <svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
}
function TrashIcon() {
  return <svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>;
}

function TaskModal({ task, onSave, onClose }) {
  const [form, setForm] = useState(task || { title: "", description: "", status: "Todo", priority: "Medium", due: "" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">{task ? "Edit Task" : "New Task"}</div>
        <label className="modal-label">Title</label>
        <input className="modal-input" placeholder="What needs to be done?" value={form.title} onChange={e => set("title", e.target.value)} />
        <label className="modal-label">Description</label>
        <textarea className="modal-textarea" placeholder="Add more details..." value={form.description} onChange={e => set("description", e.target.value)} />
        <div className="modal-row">
          <div>
            <label className="modal-label">Status</label>
            <select className="modal-select" value={form.status} onChange={e => set("status", e.target.value)}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="modal-label">Priority</label>
            <select className="modal-select" value={form.priority} onChange={e => set("priority", e.target.value)}>
              {PRIORITIES.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>
        <label className="modal-label">Due Date</label>
        <input className="modal-input" type="date" value={form.due} onChange={e => set("due", e.target.value)} style={{ colorScheme: "dark" }} />
        <div className="modal-actions">
          <button className="modal-cancel" onClick={onClose}>Cancel</button>
          <button className="modal-save" onClick={() => form.title.trim() && onSave(form)}>
            {task ? "Save Changes" : "Create Task"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TaskCard({ task, onEdit, onDelete, onToggle }) {
  const isOverdue = task.due && new Date(task.due) < new Date() && task.status !== "Done";
  return (
    <div className={`task-card ${task.status === "Done" ? "done" : ""}`} onClick={() => onEdit(task)}>
      <div
        className={`task-check ${task.status === "Done" ? "checked" : ""}`}
        onClick={e => { e.stopPropagation(); onToggle(task.id); }}
      />
      <div className="task-body">
        <div className={`task-title ${task.status === "Done" ? "done" : ""}`}>{task.title}</div>
        {task.description && <div className="task-desc">{task.description}</div>}
        <div className="task-meta">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          {task.due && <span className={`task-due ${isOverdue ? "overdue" : ""}`}>{isOverdue ? "⚠ " : ""}{task.due}</span>}
        </div>
      </div>
      <div className="task-actions">
        <button className="icon-btn edit" onClick={e => { e.stopPropagation(); onEdit(task); }} title="Edit"><EditIcon /></button>
        <button className="icon-btn delete" onClick={e => { e.stopPropagation(); onDelete(task.id); }} title="Delete"><TrashIcon /></button>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [authError, setAuthError] = useState("");
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("list");
  const [users, setUsers] = useState([DEMO_USER]);

  const handleAuth = () => {
    setAuthError("");
    if (authMode === "login") {
      const found = users.find(u => u.email === authForm.email && u.password === authForm.password);
      if (found) setUser(found);
      else setAuthError("Invalid email or password.");
    } else {
      if (!authForm.name || !authForm.email || !authForm.password) { setAuthError("All fields required."); return; }
      if (users.find(u => u.email === authForm.email)) { setAuthError("Email already registered."); return; }
      const newUser = { name: authForm.name, email: authForm.email, password: authForm.password };
      setUsers(u => [...u, newUser]);
      setUser(newUser);
    }
  };

  const handleSave = (form) => {
    if (modal.editing) {
      setTasks(ts => ts.map(t => t.id === modal.editing.id ? { ...t, ...form } : t));
    } else {
      setTasks(ts => [...ts, { ...form, id: nextId++, createdAt: Date.now() }]);
    }
    setModal(null);
  };

  const handleDelete = (id) => setTasks(ts => ts.filter(t => t.id !== id));

  const handleToggle = (id) => {
    setTasks(ts => ts.map(t => t.id === id
      ? { ...t, status: t.status === "Done" ? "Todo" : "Done" } : t));
  };

  const filtered = tasks.filter(t => {
    const matchFilter = filter === "All" || t.status === filter;
    const matchSearch = !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.description?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const counts = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === "Todo").length,
    inProgress: tasks.filter(t => t.status === "In Progress").length,
    done: tasks.filter(t => t.status === "Done").length,
  };

  if (!user) {
    return (
      <div className="auth-bg">
        <div className="auth-grid" />
        <div className="auth-glow" />
        <div className="auth-card">
          <div className="auth-logo">
            <div className="auth-logo-mark">TM</div>
            <div className="auth-logo-text">TaskMaster</div>
          </div>
          <div className="auth-title">{authMode === "login" ? "Welcome back" : "Create account"}</div>
          <div className="auth-subtitle">{authMode === "login" ? "Sign in to your workspace" : "Start managing your tasks"}</div>
          {authError && <div className="auth-error">{authError}</div>}
          {authMode === "signup" && (
            <>
              <label className="auth-label">Name</label>
              <input className="auth-input" placeholder="Your name" value={authForm.name} onChange={e => setAuthForm(f => ({ ...f, name: e.target.value }))} />
            </>
          )}
          <label className="auth-label">Email</label>
          <input className="auth-input" type="email" placeholder="you@email.com" value={authForm.email} onChange={e => setAuthForm(f => ({ ...f, email: e.target.value }))} />
          <label className="auth-label">Password</label>
          <input className="auth-input" type="password" placeholder="••••••••" value={authForm.password}
            onChange={e => setAuthForm(f => ({ ...f, password: e.target.value }))}
            onKeyDown={e => e.key === "Enter" && handleAuth()} />
          <button className="auth-btn" onClick={handleAuth}>{authMode === "login" ? "Sign In" : "Create Account"}</button>
          <div className="auth-switch">
            {authMode === "login" ? <>Don't have an account? <span onClick={() => { setAuthMode("signup"); setAuthError(""); }}>Sign up</span></> : <>Already have an account? <span onClick={() => { setAuthMode("login"); setAuthError(""); }}>Sign in</span></>}
          </div>
          {authMode === "login" && (
            <div style={{ textAlign: "center", marginTop: 16, fontSize: 11, color: "#334155", fontFamily: "'JetBrains Mono', monospace" }}>
              demo: kushal@demo.com / demo123
            </div>
          )}
        </div>
      </div>
    );
  }

  const ListIcon = () => <svg viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>;
  const KanbanIcon = () => <svg viewBox="0 0 24 24"><rect x="3" y="3" width="5" height="11"/><rect x="10" y="3" width="5" height="7"/><rect x="17" y="3" width="5" height="15"/></svg>;

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <div className="header-logo-mark">TM</div>
          <div className="header-title">TaskMaster</div>
        </div>
        <div className="header-right">
          <div className="header-user">Hello, <strong>{user.name}</strong></div>
          <button className="logout-btn" onClick={() => setUser(null)}>Sign Out</button>
        </div>
      </header>

      <div className="main">
        <div className="stats-row">
          {[
            { label: "Total Tasks", value: counts.total, cls: "" },
            { label: "To Do", value: counts.todo, cls: "amber" },
            { label: "In Progress", value: counts.inProgress, cls: "green" },
            { label: "Completed", value: counts.done, cls: "purple" },
          ].map((s, i) => (
            <div className="stat-card" key={s.label} style={{ animationDelay: `${i * 0.07}s` }}>
              <div className="stat-label">{s.label}</div>
              <div className={`stat-value ${s.cls}`}>{s.value}</div>
            </div>
          ))}
        </div>

        <div className="toolbar">
          <button className="add-btn" onClick={() => setModal({ editing: null })}>
            <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> New Task
          </button>
          <input className="search-input" placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} />
          <div className="filter-group">
            <span className="filter-label">Filter:</span>
            {["All", ...STATUSES].map(f => (
              <button key={f} className={`filter-pill ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
          <div className="view-toggle">
            <button className={`view-btn ${view === "list" ? "active" : ""}`} onClick={() => setView("list")}><ListIcon /> List</button>
            <button className={`view-btn ${view === "kanban" ? "active" : ""}`} onClick={() => setView("kanban")}><KanbanIcon /> Board</button>
          </div>
        </div>

        {view === "list" ? (
          <div>
            {filtered.length === 0 ? (
              <div className="empty">
                <div className="empty-icon">◻</div>
                <div className="empty-title">No tasks found</div>
                <div className="empty-sub">{search ? "Try a different search term" : "Create a task to get started"}</div>
              </div>
            ) : (
              <>
                <div className="section-header">
                  <div className="section-title">Tasks</div>
                  <div className="section-count">{filtered.length}</div>
                </div>
                {filtered.map(task => (
                  <TaskCard key={task.id} task={task}
                    onEdit={t => setModal({ editing: t })}
                    onDelete={handleDelete}
                    onToggle={handleToggle} />
                ))}
              </>
            )}
          </div>
        ) : (
          <div className="columns">
            {STATUSES.map(status => {
              const col = filtered.filter(t => t.status === status);
              const dotColor = status === "Todo" ? "#94a3b8" : status === "In Progress" ? "#4ade80" : "#a78bfa";
              const borderColor = status === "Todo" ? "#1e293b" : status === "In Progress" ? "#166534" : "#5b21b6";
              const textColor = status === "Todo" ? "#64748b" : status === "In Progress" ? "#4ade80" : "#a78bfa";
              return (
                <div className="column" key={status}>
                  <div className="column-header" style={{ borderColor, background: `${borderColor}22` }}>
                    <div className="col-dot" style={{ background: dotColor }} />
                    <div className="col-title" style={{ color: textColor }}>{status}</div>
                    <div className="col-count">{col.length}</div>
                  </div>
                  {col.length === 0 ? (
                    <div style={{ padding: "24px 0", textAlign: "center", color: "#334155", fontSize: 13 }}>No tasks</div>
                  ) : col.map(task => (
                    <TaskCard key={task.id} task={task}
                      onEdit={t => setModal({ editing: t })}
                      onDelete={handleDelete}
                      onToggle={handleToggle} />
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {modal && (
        <TaskModal
          task={modal.editing}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}

export default function TaskManagementApp() {
  return (
    <>
      <style>{styles}</style>
      <App />
    </>
  );
}
