import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getBungalows, getBungalow, createBungalow,
  addFamilyMember, deleteFamilyMember,
  addHouseHelp, deleteHouseHelp, verifyHouseHelp,
} from "../api/resources";

const EMPTY_MEMBER = { name: "", relation: "", age: "", gender: "", contact: "" };
const EMPTY_HELP = { name: "", role: "maid", contact: "", id_proof_number: "", entry_time: "", exit_time: "" };
const EMPTY_BUNGALOW = { number: "", block: "", area_sqft: "" };

export default function HomeInformation() {
  const { user, canManage } = useAuth();
  const [bungalowList, setBungalowList] = useState([]);
  const [selectedId, setSelectedId] = useState(user?.bungalow_id || null);
  const [bungalow, setBungalow] = useState(null);

  const [memberForm, setMemberForm] = useState(EMPTY_MEMBER);
  const [helpForm, setHelpForm] = useState(EMPTY_HELP);
  const [bungalowForm, setBungalowForm] = useState(EMPTY_BUNGALOW);
  const [showBungalowForm, setShowBungalowForm] = useState(false);

  useEffect(() => {
    if (canManage) getBungalows().then(setBungalowList);
  }, [canManage]);

  useEffect(() => {
    if (selectedId) getBungalow(selectedId).then(setBungalow);
    else setBungalow(null);
  }, [selectedId]);

  function reload() {
    if (selectedId) getBungalow(selectedId).then(setBungalow);
    if (canManage) getBungalows().then(setBungalowList);
  }

  async function handleAddMember(e) {
    e.preventDefault();
    await addFamilyMember(selectedId, { ...memberForm, age: memberForm.age ? Number(memberForm.age) : null });
    setMemberForm(EMPTY_MEMBER);
    reload();
  }

  async function handleAddHelp(e) {
    e.preventDefault();
    await addHouseHelp(selectedId, helpForm);
    setHelpForm(EMPTY_HELP);
    reload();
  }

  async function handleCreateBungalow(e) {
    e.preventDefault();
    const created = await createBungalow({ ...bungalowForm, area_sqft: bungalowForm.area_sqft ? Number(bungalowForm.area_sqft) : null });
    setBungalowForm(EMPTY_BUNGALOW);
    setShowBungalowForm(false);
    setSelectedId(created.id);
    reload();
  }

  return (
    <div className="page">
      {canManage && (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label>Select a bungalow to view / manage</label>
              <select value={selectedId || ""} onChange={(e) => setSelectedId(Number(e.target.value))}>
                <option value="">Choose a bungalow</option>
                {bungalowList.map((b) => (
                  <option key={b.id} value={b.id}>{b.number} · {b.family_member_count} family members</option>
                ))}
              </select>
            </div>
            <button className="btn btn--primary btn--small" onClick={() => setShowBungalowForm((s) => !s)}>
              {showBungalowForm ? "Cancel" : "Add bungalow"}
            </button>
          </div>

          {showBungalowForm && (
            <form onSubmit={handleCreateBungalow} style={{ marginTop: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                <div className="field"><label>Number</label><input value={bungalowForm.number} onChange={(e) => setBungalowForm({ ...bungalowForm, number: e.target.value })} placeholder="A-101" required /></div>
                <div className="field"><label>Block</label><input value={bungalowForm.block} onChange={(e) => setBungalowForm({ ...bungalowForm, block: e.target.value })} /></div>
                <div className="field"><label>Area (sqft)</label><input type="number" value={bungalowForm.area_sqft} onChange={(e) => setBungalowForm({ ...bungalowForm, area_sqft: e.target.value })} /></div>
              </div>
              <button className="btn btn--primary" type="submit">Create bungalow</button>
            </form>
          )}
        </div>
      )}

      {!selectedId && (
        <div className="card"><div className="empty-state">
          {canManage ? "Choose a bungalow above to view its details." : "No home information on file yet."}
        </div></div>
      )}

      {bungalow && (
        <>
          <div className="card">
            <div className="section-title">{bungalow.number} {bungalow.block && `· Block ${bungalow.block}`}</div>
            <p className="muted">
              {bungalow.area_sqft ? `${bungalow.area_sqft} sqft · ` : ""}
              {bungalow.is_occupied ? "Occupied" : "Vacant"} · {bungalow.family_members.length} family members registered
            </p>
          </div>

          <div className="card">
            <div className="section-title">Family members</div>
            <table>
              <thead><tr><th>Name</th><th>Relation</th><th>Age</th><th>Gender</th><th>Contact</th><th></th></tr></thead>
              <tbody>
                {bungalow.family_members.map((m) => (
                  <tr key={m.id}>
                    <td>{m.name}</td><td>{m.relation}</td><td>{m.age}</td><td>{m.gender}</td><td>{m.contact}</td>
                    <td><button className="btn btn--danger btn--small" onClick={async () => { await deleteFamilyMember(selectedId, m.id); reload(); }}>Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <form onSubmit={handleAddMember} style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1.2fr 1fr 0.6fr 0.8fr 1fr auto", gap: 8, alignItems: "end" }}>
              <div className="field" style={{ marginBottom: 0 }}><label>Name</label><input value={memberForm.name} onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })} required /></div>
              <div className="field" style={{ marginBottom: 0 }}><label>Relation</label><input value={memberForm.relation} onChange={(e) => setMemberForm({ ...memberForm, relation: e.target.value })} placeholder="Spouse" /></div>
              <div className="field" style={{ marginBottom: 0 }}><label>Age</label><input type="number" value={memberForm.age} onChange={(e) => setMemberForm({ ...memberForm, age: e.target.value })} /></div>
              <div className="field" style={{ marginBottom: 0 }}><label>Gender</label><input value={memberForm.gender} onChange={(e) => setMemberForm({ ...memberForm, gender: e.target.value })} /></div>
              <div className="field" style={{ marginBottom: 0 }}><label>Contact</label><input value={memberForm.contact} onChange={(e) => setMemberForm({ ...memberForm, contact: e.target.value })} /></div>
              <button className="btn btn--primary btn--small" type="submit">Add</button>
            </form>
          </div>

          <div className="card">
            <div className="section-title">House help (maids, cooks, drivers, etc.)</div>
            <table>
              <thead><tr><th>Name</th><th>Role</th><th>Timing</th><th>Contact</th><th>Verified</th><th></th></tr></thead>
              <tbody>
                {bungalow.house_helps.map((h) => (
                  <tr key={h.id}>
                    <td>{h.name}</td>
                    <td style={{ textTransform: "capitalize" }}>{h.role}</td>
                    <td>{h.entry_time && h.exit_time ? `${h.entry_time} – ${h.exit_time}` : "—"}</td>
                    <td>{h.contact}</td>
                    <td>{h.is_verified
                      ? <span className="badge badge--approved">verified</span>
                      : canManage
                        ? <button className="btn btn--ghost btn--small" onClick={async () => { await verifyHouseHelp(selectedId, h.id); reload(); }}>Verify</button>
                        : <span className="badge badge--pending">pending</span>}
                    </td>
                    <td><button className="btn btn--danger btn--small" onClick={async () => { await deleteHouseHelp(selectedId, h.id); reload(); }}>Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <form onSubmit={handleAddHelp} style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1.2fr 1fr 0.7fr 0.7fr 1fr auto", gap: 8, alignItems: "end" }}>
              <div className="field" style={{ marginBottom: 0 }}><label>Name</label><input value={helpForm.name} onChange={(e) => setHelpForm({ ...helpForm, name: e.target.value })} required /></div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Role</label>
                <select value={helpForm.role} onChange={(e) => setHelpForm({ ...helpForm, role: e.target.value })}>
                  <option value="maid">Maid</option>
                  <option value="cook">Cook</option>
                  <option value="driver">Driver</option>
                  <option value="gardener">Gardener</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="field" style={{ marginBottom: 0 }}><label>Entry</label><input placeholder="09:00" value={helpForm.entry_time} onChange={(e) => setHelpForm({ ...helpForm, entry_time: e.target.value })} /></div>
              <div className="field" style={{ marginBottom: 0 }}><label>Exit</label><input placeholder="13:00" value={helpForm.exit_time} onChange={(e) => setHelpForm({ ...helpForm, exit_time: e.target.value })} /></div>
              <div className="field" style={{ marginBottom: 0 }}><label>Contact</label><input value={helpForm.contact} onChange={(e) => setHelpForm({ ...helpForm, contact: e.target.value })} /></div>
              <button className="btn btn--primary btn--small" type="submit">Add</button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
