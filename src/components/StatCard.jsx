export default function StatCard({ label, value, tone }) {
  return (
    <div className="card">
      <div className="muted">{label}</div>
      <div className={`num ${tone || ""}`}>{value}</div>
    </div>
  );
}
