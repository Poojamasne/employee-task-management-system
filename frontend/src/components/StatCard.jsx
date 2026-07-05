export default function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <span className="stat-label">{label}</span>
      <strong>{value ?? 0}</strong>
    </div>
  );
}
