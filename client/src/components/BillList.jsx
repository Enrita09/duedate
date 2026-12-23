function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

export default function BillList({ bills, busyId, onEdit, onPay, onDelete }) {
  if (bills.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon" aria-hidden="true">₹</span>
        <h3>No bills yet</h3>
        <p>Add your first bill to keep its due date in view.</p>
      </div>
    );
  }

  return (
    <div className="bill-list">
      {bills.map((bill) => (
        <article className={`bill-row ${bill.status === "paid" ? "bill-row-paid" : ""}`} key={bill._id}>
          <div className="bill-mark" aria-hidden="true">{bill.name.trim().charAt(0).toUpperCase()}</div>
          <div className="bill-main">
            <div className="bill-title-line">
              <h3>{bill.name}</h3>
              <span className={`status-pill status-${bill.status}`}>
                {bill.status === "paid" ? "Paid" : bill.frequency}
              </span>
            </div>
            <p>{bill.category} <span aria-hidden="true">·</span> Due {formatDate(bill.dueDate)}</p>
          </div>
          <strong className="bill-amount">{formatCurrency(bill.amount)}</strong>
          <div className="bill-actions">
            {bill.status === "active" && (
              <button
                type="button"
                className="button button-paid"
                disabled={busyId === bill._id}
                onClick={() => onPay(bill)}
              >
                {busyId === bill._id ? "Saving…" : "Mark paid"}
              </button>
            )}
            <button type="button" className="text-button" onClick={() => onEdit(bill)}>Edit</button>
            <button
              type="button"
              className="text-button text-danger"
              disabled={busyId === bill._id}
              onClick={() => onDelete(bill)}
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
