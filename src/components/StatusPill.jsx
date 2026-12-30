const LABELS = {
  pending: "Pending", accepted: "Accepted", approved: "Approved", rejected: "Rejected",
  open: "Open", closed: "Closed", expired: "Expired", active: "Active", inactive: "Inactive",
};

export default function StatusPill({ status }) {
  return <span className={`pill s-${status}`}>{LABELS[status] || status}</span>;
}
