// Reusable: previous / next buttons. Hidden when everything fits on one page.
export default function Pager({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="kv pager" aria-label="Pages">
      <button className="btn-o" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
      <span className="muted">Page {page} of {totalPages}</span>
      <button className="btn-o" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next</button>
    </nav>
  );
}
