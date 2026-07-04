import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getInvoices, payInvoice, createInvoice, getFinanceSummary, getBungalows } from "../api/resources";
import Badge from "../components/Badge";

export default function Finance() {
  const { canManage, user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [summary, setSummary] = useState(null);
  const [bungalows, setBungalows] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ bungalow_id: "", period: "", amount: "", due_date: "", notes: "" });
  const [payingId, setPayingId] = useState(null);

  function load() {
    getInvoices().then(setInvoices);
    if (canManage) {
      getFinanceSummary().then(setSummary);
      getBungalows().then(setBungalows);
    }
  }
  useEffect(load, [canManage]);

  async function handlePay(invoiceId) {
    const amount = invoices.find((i) => i.id === invoiceId)?.amount;
    await payInvoice(invoiceId, { amount_paid: amount, method: "upi" });
    setPayingId(null);
    load();
  }

  async function handleCreateInvoice(e) {
    e.preventDefault();
    await createInvoice({
      bungalow_id: Number(form.bungalow_id),
      period: form.period,
      amount: Number(form.amount),
      due_date: new Date(form.due_date).toISOString(),
      notes: form.notes,
    });
    setForm({ bungalow_id: "", period: "", amount: "", due_date: "", notes: "" });
    setShowForm(false);
    load();
  }

  return (
    <div className="page">
      {canManage && summary && (
        <div className="stat-grid">
          <div className="stat-card"><div className="stat-card__label">Total billed</div><div className="stat-card__value mono">₹{summary.total_billed.toLocaleString()}</div></div>
          <div className="stat-card"><div className="stat-card__label">Collected</div><div className="stat-card__value mono">₹{summary.total_collected.toLocaleString()}</div></div>
          <div className="stat-card"><div className="stat-card__label">Pending</div><div className="stat-card__value mono">₹{summary.total_pending.toLocaleString()}</div></div>
          <div className="stat-card"><div className="stat-card__label">Overdue</div><div className="stat-card__value mono">₹{summary.total_overdue.toLocaleString()}</div></div>
        </div>
      )}

      {canManage && (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div className="section-title" style={{ marginBottom: 0 }}>Raise a maintenance invoice</div>
            <button className="btn btn--primary btn--small" onClick={() => setShowForm((s) => !s)}>
              {showForm ? "Cancel" : "New invoice"}
            </button>
          </div>
          {showForm && (
            <form onSubmit={handleCreateInvoice} style={{ marginTop: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="field">
                  <label>Bungalow</label>
                  <select value={form.bungalow_id} onChange={(e) => setForm({ ...form, bungalow_id: e.target.value })} required>
                    <option value="">Select bungalow</option>
                    {bungalows.map((b) => <option key={b.id} value={b.id}>{b.number}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Period</label>
                  <input placeholder="2026-07" value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} required />
                </div>
                <div className="field">
                  <label>Amount (₹)</label>
                  <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
                </div>
                <div className="field">
                  <label>Due date</label>
                  <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} required />
                </div>
              </div>
              <div className="field">
                <label>Notes (optional)</label>
                <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <button className="btn btn--primary" type="submit">Create invoice</button>
            </form>
          )}
        </div>
      )}

      <div className="card">
        <div className="section-title">{canManage ? "All maintenance invoices" : "Your maintenance bills"}</div>
        {invoices.length === 0 ? (
          <div className="empty-state">No invoices yet.</div>
        ) : (
          <table>
            <thead>
              <tr>
                {canManage && <th>Bungalow</th>}
                <th>Period</th><th>Amount</th><th>Due date</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((i) => (
                <tr key={i.id}>
                  {canManage && <td>#{i.bungalow_id}</td>}
                  <td>{i.period}</td>
                  <td className="mono">₹{i.amount.toLocaleString()}</td>
                  <td>{new Date(i.due_date).toLocaleDateString()}</td>
                  <td><Badge status={i.status} /></td>
                  <td>
                    {!canManage && i.status !== "paid" && (
                      <button className="btn btn--primary btn--small" onClick={() => handlePay(i.id)}>
                        Pay ₹{i.amount.toLocaleString()}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
