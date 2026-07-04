import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getNotifications, getRequests, getInvoices, getFinanceSummary } from "../api/resources";
import Badge from "../components/Badge";

export default function Home() {
  const { user, canManage } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [requests, setRequests] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    getNotifications().then(setNotifications);
    getRequests().then(setRequests);
    getInvoices().then(setInvoices);
    if (canManage) getFinanceSummary().then(setSummary);
  }, [canManage]);

  const pinned = notifications.filter((n) => n.is_pinned).slice(0, 2);
  const pendingRequests = requests.filter((r) => r.status === "pending" || r.status === "under_review");
  const outstandingInvoices = invoices.filter((i) => i.status !== "paid");

  return (
    <div className="page">
      <div className="notice-board">
        <h1>Welcome back, {user?.full_name?.split(" ")[0]}</h1>
        <p>Here's what's pinned to the society notice board today.</p>
        {pinned.length === 0 && <p style={{ marginTop: 14 }}>Nothing pinned right now — check Notifications for the full list.</p>}
        {pinned.map((n) => (
          <div className="pin-note" key={n.id}>
            <span className="pin-note__dot" />
            <div>
              <strong>{n.title}</strong>
              <div style={{ marginTop: 2, color: "#C9C2B2" }}>{n.message}</div>
            </div>
          </div>
        ))}
      </div>

      {canManage && summary && (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-card__label">Total billed</div>
            <div className="stat-card__value mono">₹{summary.total_billed.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__label">Collected</div>
            <div className="stat-card__value mono">₹{summary.total_collected.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__label">Pending</div>
            <div className="stat-card__value mono">₹{summary.total_pending.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__label">Overdue</div>
            <div className="stat-card__value mono">₹{summary.total_overdue.toLocaleString()}</div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="section-title">
          {canManage ? "Requests awaiting review" : "Your open requests"}
        </div>
        {pendingRequests.length === 0 ? (
          <div className="empty-state">Nothing here right now.</div>
        ) : (
          <table>
            <thead>
              <tr><th>Title</th><th>Category</th><th>Priority</th><th>Status</th></tr>
            </thead>
            <tbody>
              {pendingRequests.slice(0, 5).map((r) => (
                <tr key={r.id}>
                  <td>{r.title}</td>
                  <td style={{ textTransform: "capitalize" }}>{r.category}</td>
                  <td style={{ textTransform: "capitalize" }}>{r.priority}</td>
                  <td><Badge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!canManage && (
        <div className="card">
          <div className="section-title">Your maintenance bills</div>
          {outstandingInvoices.length === 0 ? (
            <div className="empty-state">You're all caught up — no dues pending.</div>
          ) : (
            <table>
              <thead><tr><th>Period</th><th>Amount</th><th>Due date</th><th>Status</th></tr></thead>
              <tbody>
                {outstandingInvoices.map((i) => (
                  <tr key={i.id}>
                    <td>{i.period}</td>
                    <td className="mono">₹{i.amount.toLocaleString()}</td>
                    <td>{new Date(i.due_date).toLocaleDateString()}</td>
                    <td><Badge status={i.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
