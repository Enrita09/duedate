import { useEffect, useState } from "react";

const EMPTY_FORM = {
  name: "",
  amount: "",
  category: "",
  dueDate: "",
  frequency: "one-time",
};

function initialValues(bill) {
  if (!bill) return EMPTY_FORM;
  const date = new Date(bill.dueDate);
  const dueDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  return {
    name: bill.name,
    amount: String(bill.amount),
    category: bill.category,
    dueDate,
    frequency: bill.frequency,
  };
}

export default function BillForm({ bill, busy, onCancel, onSubmit }) {
  const [values, setValues] = useState(() => initialValues(bill));
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    setValues(initialValues(bill));
    setValidationError("");
  }, [bill]);

  function update(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submit(event) {
    event.preventDefault();
    const amount = Number(values.amount);
    if (!values.name.trim() || !values.category.trim() || !values.dueDate) {
      setValidationError("Complete each field before saving.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setValidationError("Amount must be greater than ₹0.");
      return;
    }
    setValidationError("");
    onSubmit({
      name: values.name.trim(),
      amount,
      category: values.category.trim(),
      dueDate: values.dueDate,
      frequency: values.frequency,
    });
  }

  return (
    <form className="bill-form" onSubmit={submit} noValidate>
      <div className="form-heading">
        <div>
          <p className="eyebrow">{bill ? "UPDATE DETAILS" : "NEW REMINDER"}</p>
          <h2>{bill ? "Edit bill" : "Add a bill"}</h2>
        </div>
        {bill && (
          <button type="button" className="icon-button" onClick={onCancel} aria-label="Close form">
            ×
          </button>
        )}
      </div>
      <label>
        Bill name
        <input name="name" value={values.name} onChange={update} maxLength="120" required />
      </label>
      <div className="form-row">
        <label>
          Amount (₹)
          <input
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            value={values.amount}
            onChange={update}
            required
          />
        </label>
        <label>
          Category
          <input
            name="category"
            value={values.category}
            onChange={update}
            maxLength="80"
            required
          />
        </label>
      </div>
      <div className="form-row">
        <label>
          Due date
          <input name="dueDate" type="date" value={values.dueDate} onChange={update} required />
        </label>
        <label>
          Frequency
          <select name="frequency" value={values.frequency} onChange={update}>
            <option value="one-time">One-time</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </label>
      </div>
      {validationError && <p className="form-error" role="alert">{validationError}</p>}
      <div className="form-actions">
        {bill && (
          <button type="button" className="button button-quiet" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
        )}
        <button type="submit" className="button button-primary" disabled={busy}>
          {busy ? "Saving…" : bill ? "Save changes" : "Add bill"}
        </button>
      </div>
    </form>
  );
}
