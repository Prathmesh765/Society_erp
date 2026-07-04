import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getRequests, createRequest, reviewRequest } from "../api/resources";
import Badge from "../components/Badge";

const EMPTY_FORM = { title: "", description: "", category: "amenity", estimated_cost: "", priority: "normal" };

export default function Requests() {
  const { canManage } = useAuth();
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [reviewDrafts, setReviewDrafts] = useState({});

  function load() {
    getRequests().then(setRequests);
  }
  useEffect(load, []);

  async function handleCreate(e) {
    e.preventDefault();
    await createRequest({ ...form, estimated_cost: form.estimated_cost ? Number(form.estimated_cost) : null });
    setForm(EMPTY_FORM);
    setShowForm(false);
    load();
  }

  async function handleReview(id, status) {
    const comment = reviewDrafts[id] || "";
    await reviewRequest(id, { status, review_comment: comment });
    load();
  }

  return (
    <div className="page">
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="section-title" style={{ marginBottom: 0 }}>Raise a request</div>
          <button className="btn btn--primary btn--small" onClick={() => setShowForm((s) => !s)}>
            {showForm ? "Cancel" : "New request"}
          </button>
        </div>
        <p className="muted" style={{ marginTop: 6 }}>
          Use this for anything from a repair to a new society amenity — e.g. "Build a tennis court".
        </p>
        {showForm && (
          <form onSubmit={handleCreate} style={{ marginTop: 12 }}>
            <div className="field">
              <label>Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="e.g. Build a tennis court" />
            </div>
            <div className="field">
              <label>Description</label>
              <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <div className="field">
                <label>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="amenity">New amenity</option>
                  <option value="maintenance">Maintenance / repair</option>
                  <option value="complaint">Complaint</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="field">
                <label>Priority</label>
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="field">
                <label>Estimated cost (₹, optional)</label>
                <input type="number" value={form.estimated_cost} onChange={(e) => setForm({ ...form, estimated_cost: e.target.value })} />
              </div>
            </div>
            <button className="btn btn--primary" type="submit">Submit request</button>
          </form>
        )}
      </div>

      <div className="card">
        <div className="section-title">{canManage ? "All requests" : "Your requests"}</div>
        {requests.length === 0 ? (
          <div className="empty-state">No requests yet.</div>
        ) : (
          requests.map((r) => (
            <div key={r.id} style={{ padding: "14px 0", borderBottom: "1px solid var(--line-card)" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div>
                  <strong>{r.title}</strong>{" "}
                  <span className="muted" style={{ textTransform: "capitalize" }}>· {r.category.replace("_", " ")}</span>
                </div>
                <Badge status={r.status} />
              </div>
              {r.description && <p className="muted" style={{ marginTop: 4 }}>{r.description}</p>}
              <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                Priority: {r.priority} {r.estimated_cost ? `· Est. cost ₹${r.estimated_cost.toLocaleString()}` : ""}
              </div>
              {r.review_comment && (
                <div className="muted" style={{ marginTop: 6, fontStyle: "italic" }}>Reviewer note: {r.review_comment}</div>
              )}

              {canManage && r.status !== "completed" && r.status !== "rejected" && (
                <div style={{ marginTop: 10, display: "flex", gap: 8, alignItems: "center" }}>
                  <input
                    placeholder="Add a review comment (optional)"
                    style={{ maxWidth: 320 }}
                    value={reviewDrafts[r.id] || ""}
                    onChange={(e) => setReviewDrafts({ ...reviewDrafts, [r.id]: e.target.value })}
                  />
                  <button className="btn btn--ghost btn--small" onClick={() => handleReview(r.id, "under_review")}>Mark reviewing</button>
                  <button className="btn btn--primary btn--small" onClick={() => handleReview(r.id, "approved")}>Approve</button>
                  <button className="btn btn--danger btn--small" onClick={() => handleReview(r.id, "rejected")}>Reject</button>
                  {r.status === "approved" && (
                    <button className="btn btn--ghost btn--small" onClick={() => handleReview(r.id, "completed")}>Mark completed</button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
