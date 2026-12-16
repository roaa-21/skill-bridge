const LABELS = { pending: "Pending", accepted: "Accepted", rejected: "Rejected" };

export default function StatusPill({ status }) {
  return <span className={`pill s-${status}`}>{LABELS[status] || status}</span>;
}
