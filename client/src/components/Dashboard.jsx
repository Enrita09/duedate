function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value || 0);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

function SummaryCard({ title, bills, tone }) {
  return (
    <section className={`summary-card summary-card-${tone}`}>
      <div className="summary-card-heading">
        <h2>{title}</h2>
        <span className="summary-count">{bills.length}</span>
      </div>
      {bills.length === 0 ? (
        <p className="muted">Nothing due here.</p>
      ) : (
        <ul className="summary-list">
          {bills.slice(0, 4).map((bill) => (
            <li key={bill._id}>
              <span>{bill.name}</span>
              <span>{formatDate(bill.dueDate)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Dashboard({ data }) {
  return (
    <section className="dashboard">
      <div className="paid-card">
        <div>
          <p className="eyebrow">THIS MONTH</p>
          <h2>Paid so far</h2>
        </div>
        <strong>{formatCurrency(data.totalPaidThisMonth)}</strong>
      </div>
      <div className="summary-grid">
        <SummaryCard title="Upcoming · next 7 days" bills={data.upcoming} tone="upcoming" />
        <SummaryCard title="Overdue" bills={data.overdue} tone="overdue" />
      </div>
    </section>
  );
}
