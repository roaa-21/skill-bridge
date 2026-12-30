const LABELS = {
  pending: "Pending", accepted: "Accepted", approved: "Approved", rejected: "Rejected", closed: "Closed",
};

export default function StatusPill({ status }) {
  return <span className={`pill s-${status}`}>{LABELS[status] || status}</span>;
}
