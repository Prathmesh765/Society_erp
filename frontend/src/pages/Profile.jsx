import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { updateMyProfile } from "../api/resources";

export default function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ full_name: user?.full_name || "", phone: user?.phone || "", password: "" });
  const [saved, setSaved] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    await updateMyProfile({ full_name: form.full_name, phone: form.phone, password: form.password || undefined });
    setForm({ ...form, password: "" });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="page">
      <div className="card" style={{ maxWidth: 460 }}>
        <div className="section-title">Your profile</div>
        <p className="muted" style={{ marginBottom: 16 }}>{user?.email} · {user?.role.replace("_", " ")}</p>

        <form onSubmit={handleSave}>
          <div className="field">
            <label>Full name</label>
            <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
          </div>
          <div className="field">
            <label>Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="field">
            <label>New password (leave blank to keep current)</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <button className="btn btn--primary" type="submit">Save changes</button>
          {saved && <span className="muted" style={{ marginLeft: 12 }}>Saved.</span>}
        </form>
      </div>
    </div>
  );
}
