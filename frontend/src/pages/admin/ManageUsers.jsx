import { useEffect, useState } from "react";
import { getUsers, createUser, changeUserRole, deactivateUser, getBungalows } from "../../api/resources";

const EMPTY_FORM = { full_name: "", email: "", phone: "", password: "", role: "resident", bungalow_id: "" };

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [bungalows, setBungalows] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  function load() {
    getUsers().then(setUsers);
    getBungalows().then(setBungalows);
  }
  useEffect(load, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await createUser({ ...form, bungalow_id: form.bungalow_id ? Number(form.bungalow_id) : null });
      setForm(EMPTY_FORM);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not create user.");
    }
  }

  return (
    <div className="page">
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="section-title" style={{ marginBottom: 0 }}>Residents & staff accounts</div>
          <button className="btn btn--primary btn--small" onClick={() => setShowForm((s) => !s)}>
            {showForm ? "Cancel" : "Add account"}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} style={{ marginTop: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="field"><label>Full name</label><input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required /></div>
              <div className="field"><label>Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
              <div className="field"><label>Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="field"><label>Temporary password</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
              <div className="field">
                <label>Role</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="resident">Resident</option>
                  <option value="society_head">Society Head</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="field">
                <label>Bungalow</label>
                <select value={form.bungalow_id} onChange={(e) => setForm({ ...form, bungalow_id: e.target.value })}>
                  <option value="">None</option>
                  {bungalows.map((b) => <option key={b.id} value={b.id}>{b.number}</option>)}
                </select>
              </div>
            </div>
            {error && <div className="error-text">{error}</div>}
            <button className="btn btn--primary" type="submit">Create account</button>
          </form>
        )}
      </div>

      <div className="card">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Bungalow</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.full_name}</td>
                <td>{u.email}</td>
                <td>
                  <select value={u.role} onChange={async (e) => { await changeUserRole(u.id, e.target.value); load(); }}>
                    <option value="resident">Resident</option>
                    <option value="society_head">Society Head</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td>{u.bungalow_id ? `#${u.bungalow_id}` : "—"}</td>
                <td>{u.is_active ? <span className="badge badge--approved">active</span> : <span className="badge badge--rejected">inactive</span>}</td>
                <td>
                  {u.is_active && (
                    <button className="btn btn--danger btn--small" onClick={async () => { await deactivateUser(u.id); load(); }}>
                      Deactivate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
