import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getNotifications, createNotification, deleteNotification } from "../api/resources";

export default function Notifications() {
  const { canManage } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [form, setForm] = useState({ title: "", message: "", audience: "all", is_pinned: false });
  const [showForm, setShowForm] = useState(false);

  function load() {
    getNotifications().then(setNotifications);
  }
  useEffect(load, []);

  async function handleCreate(e) {
    e.preventDefault();
    await createNotification(form);
    setForm({ title: "", message: "", audience: "all", is_pinned: false });
    setShowForm(false);
    load();
  }

  async function handleDelete(id) {
    await deleteNotification(id);
    load();
  }

  return (
    <div className="page">
      {canManage && (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div className="section-title" style={{ marginBottom: 0 }}>Post a notice</div>
            <button className="btn btn--primary btn--small" onClick={() => setShowForm((s) => !s)}>
              {showForm ? "Cancel" : "New notice"}
            </button>
          </div>
          {showForm && (
            <form onSubmit={handleCreate} style={{ marginTop: 16 }}>
              <div className="field">
                <label>Title</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="field">
                <label>Message</label>
                <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
              </div>
              <div className="field">
                <label>Audience</label>
                <select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>
                  <option value="all">Everyone</option>
                  <option value="resident">Residents only</option>
                  <option value="society_head">Society heads only</option>
                  <option value="admin">Admins only</option>
                </select>
              </div>
              <div className="field" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  type="checkbox"
                  style={{ width: "auto" }}
                  checked={form.is_pinned}
                  onChange={(e) => setForm({ ...form, is_pinned: e.target.checked })}
                />
                <label style={{ marginBottom: 0 }}>Pin to top</label>
              </div>
              <button className="btn btn--primary" type="submit">Post notice</button>
            </form>
          )}
        </div>
      )}

      <div className="card">
        <div className="section-title">Notice board</div>
        {notifications.length === 0 ? (
          <div className="empty-state">No notices yet.</div>
        ) : (
          notifications.map((n) => (
            <div key={n.id} style={{ padding: "12px 0", borderBottom: "1px solid var(--line-card)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <strong>{n.is_pinned && "📌 "}{n.title}</strong>
                  <div className="muted" style={{ marginTop: 4 }}>{n.message}</div>
                  <div className="muted" style={{ marginTop: 6, fontSize: 12 }}>
                    {new Date(n.created_at).toLocaleString()} · {n.audience === "all" ? "Everyone" : n.audience.replace("_", " ")}
                  </div>
                </div>
                {canManage && (
                  <button className="btn btn--danger btn--small" onClick={() => handleDelete(n.id)}>Delete</button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
