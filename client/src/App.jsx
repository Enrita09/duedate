import { useCallback, useEffect, useState } from "react";
import { billsApi } from "./api/bills.js";
import BillForm from "./components/BillForm.jsx";
import BillList from "./components/BillList.jsx";
import Dashboard from "./components/Dashboard.jsx";
import "./styles.css";

const EMPTY_DASHBOARD = { upcoming: [], overdue: [], totalPaidThisMonth: 0 };

export default function App() {
  const [bills, setBills] = useState([]);
  const [dashboard, setDashboard] = useState(EMPTY_DASHBOARD);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingBill, setEditingBill] = useState(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [billData, dashboardData] = await Promise.all([
        billsApi.list(),
        billsApi.dashboard(),
      ]);
      setBills(billData);
      setDashboard(dashboardData);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function saveBill(values) {
    setSaving(true);
    setError("");
    try {
      if (editingBill) {
        await billsApi.update(editingBill._id, values);
      } else {
        await billsApi.create(values);
      }
      setEditingBill(null);
      await loadData();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function payBill(bill) {
    setBusyId(bill._id);
    setError("");
    try {
      await billsApi.pay(bill._id);
      await loadData();
    } catch (payError) {
      setError(payError.message);
    } finally {
      setBusyId("");
    }
  }

  async function deleteBill() {
    if (!confirmDelete) return;
    setBusyId(confirmDelete._id);
    setError("");
    try {
      await billsApi.remove(confirmDelete._id);
      setConfirmDelete(null);
      if (editingBill?._id === confirmDelete._id) setEditingBill(null);
      await loadData();
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setBusyId("");
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">D</span> DueDate</div>
        <span className="topbar-note">Bills, handled on time.</span>
      </header>

      <section className="page-heading">
        <div>
          <p className="eyebrow">YOUR MONEY, IN RHYTHM</p>
          <h1>Bill reminders</h1>
          <p>Know what is due and stay ahead of every payment.</p>
        </div>
        <button
          type="button"
          className="button button-primary"
          onClick={() => setEditingBill(null)}
        >
          + Add bill
        </button>
      </section>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button type="button" onClick={loadData}>Try again</button>
        </div>
      )}

      {loading ? (
        <div className="loading-state" role="status">Loading your bills…</div>
      ) : (
        <>
          <Dashboard data={dashboard} />
          <div className="content-grid">
            <BillForm
              key={editingBill?._id || "new"}
              bill={editingBill}
              busy={saving}
              onCancel={() => setEditingBill(null)}
              onSubmit={saveBill}
            />
            <section className="bill-section">
              <div className="section-heading">
                <h2>All bills</h2>
                <span>{bills.length} {bills.length === 1 ? "bill" : "bills"}</span>
              </div>
              {loading ? (
                <div className="loading-state">Loading your bills…</div>
              ) : (
                <BillList
                  bills={bills}
                  busyId={busyId}
                  onEdit={setEditingBill}
                  onPay={payBill}
                  onDelete={setConfirmDelete}
                />
              )}
            </section>
          </div>
        </>
      )}

      {confirmDelete && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setConfirmDelete(null);
        }}>
          <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-title">
            <p className="eyebrow">PLEASE CONFIRM</p>
            <h2 id="delete-title">Delete {confirmDelete.name}?</h2>
            <p>This bill and its payment history will be permanently removed.</p>
            <div className="form-actions">
              <button type="button" className="button button-quiet" onClick={() => setConfirmDelete(null)}>
                Keep bill
              </button>
              <button type="button" className="button button-delete" onClick={deleteBill} disabled={Boolean(busyId)}>
                {busyId ? "Deleting…" : "Delete bill"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
