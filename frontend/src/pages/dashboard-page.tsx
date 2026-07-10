const kpis = [
  { label: 'This Month', value: 'INR 18,420' },
  { label: 'Budget Left', value: 'INR 6,580' },
  { label: 'Top Category', value: 'Food & Dining' },
]

export function DashboardPage() {
  return (
    <section className="page-grid">
      <div className="panel panel-wide">
        <h2 className="panel-title">Overview</h2>
        <p className="panel-subtitle">
          Monitor your UPI spending, budget health, and top categories at a glance.
        </p>
        <div className="kpi-row">
          {kpis.map((item) => (
            <article key={item.label} className="kpi-card">
              <p className="kpi-label">{item.label}</p>
              <strong className="kpi-value">{item.value}</strong>
            </article>
          ))}
        </div>
      </div>

      <div className="panel">
        <h3 className="panel-title">Spending Trend</h3>
        <p className="panel-subtitle">Chart integration is wired in next step.</p>
      </div>

      <div className="panel">
        <h3 className="panel-title">Category Breakdown</h3>
        <p className="panel-subtitle">Pie chart and filters will be added with API data.</p>
      </div>
    </section>
  )
}
